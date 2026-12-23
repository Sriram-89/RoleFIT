"""JD-driven tailoring engine (zero-API-cost deterministic rule-based default + optional Gemini/OpenAI)."""

from __future__ import annotations

import json
import uuid
from typing import List, Tuple

import httpx

from app.config import get_settings
from app.schemas import (
    CertificationItem,
    ExperienceItem,
    ProjectItem,
    RecruiterHighlight,
    SkillsGroup,
    SuggestedSkillItem,
    TailorRequest,
    TailorResponse,
)
from app.services.ats_scorer import (
    ACTION_VERBS,
    METRIC_RE,
    _kw_pattern,
    extract_target_keywords,
)
from app.services.parser import _dedupe_preserve, categorize_skills


def _merge_skills(base: SkillsGroup, additions: List[str]) -> Tuple[SkillsGroup, List[str]]:
    existing_lower = {
        s.lower()
        for s in (base.languages + base.frameworks + base.tools + base.softSkills)
    }
    new_only = [s.strip() for s in additions if s.strip() and s.strip().lower() not in existing_lower]
    cat = categorize_skills(new_only)
    merged = SkillsGroup(
        languages=_dedupe_preserve(base.languages + cat.languages),
        frameworks=_dedupe_preserve(base.frameworks + cat.frameworks),
        tools=_dedupe_preserve(base.tools + cat.tools),
        softSkills=_dedupe_preserve(base.softSkills + cat.softSkills),
    )
    return merged, new_only


def _score_text_against_keywords(text: str, keywords: List[str]) -> Tuple[int, List[str]]:
    if not text.strip() or not keywords:
        return 0, []
    hits = [kw for kw in keywords if _kw_pattern(kw).search(text)]
    return len(hits), hits


def _reorder_bullets(bullets: List[str], keywords: List[str]) -> List[str]:
    if len(bullets) <= 1 or not keywords:
        return bullets

    def _bullet_score(idx_b: Tuple[int, str]) -> Tuple[int, int, int]:
        idx, b = idx_b
        clean = b.strip()
        kw_hits, _ = _score_text_against_keywords(clean, keywords)
        has_metric = 1 if METRIC_RE.search(clean) else 0
        first_word = clean.split()[0].lower().rstrip(".,:") if clean.split() else ""
        has_verb = 1 if first_word in ACTION_VERBS else 0
        # Preserve relative order on ties
        return (kw_hits * 3 + has_metric * 2 + has_verb, -idx, 0)

    ranked = sorted(enumerate(bullets), key=_bullet_score, reverse=True)
    return [b for _, b in ranked]


def _reorder_projects(projects: List[ProjectItem], keywords: List[str]) -> Tuple[List[ProjectItem], List[Tuple[ProjectItem, List[str]]]]:
    if not projects:
        return [], []
    scored = []
    for idx, proj in enumerate(projects):
        blob = " ".join([proj.title, *proj.techStack, *proj.bullets])
        hit_count, hits = _score_text_against_keywords(blob, keywords)
        has_links = 1 if (proj.link.strip() or proj.githubLink.strip()) else 0
        reordered_proj = proj.model_copy(update={"bullets": _reorder_bullets(proj.bullets, keywords)})
        scored.append((hit_count * 4 + has_links, -idx, reordered_proj, hits))

    scored.sort(key=lambda t: (t[0], t[1]), reverse=True)
    ordered_projects = [t[2] for t in scored]
    top_matches = [(t[2], t[3]) for t in scored if t[3]]
    return ordered_projects, top_matches


def _reorder_experience(experience: List[ExperienceItem], keywords: List[str]) -> Tuple[List[ExperienceItem], List[Tuple[ExperienceItem, List[str]]]]:
    if not experience:
        return [], []
    scored = []
    for idx, exp in enumerate(experience):
        blob = " ".join([exp.role, exp.company, *exp.bullets])
        hit_count, hits = _score_text_against_keywords(blob, keywords)
        reordered_exp = exp.model_copy(update={"bullets": _reorder_bullets(exp.bullets, keywords)})
        scored.append((hit_count * 4, -idx, reordered_exp, hits))

    scored.sort(key=lambda t: (t[0], t[1]), reverse=True)
    ordered_exp = [t[2] for t in scored]
    top_matches = [(t[2], t[3]) for t in scored if t[3]]
    return ordered_exp, top_matches


def _build_recruiter_highlights(
    top_projects: List[Tuple[ProjectItem, List[str]]],
    top_experience: List[Tuple[ExperienceItem, List[str]]],
    matched_kws: List[str],
    merged_skills: SkillsGroup,
    req: TailorRequest,
) -> List[RecruiterHighlight]:
    highlights: List[RecruiterHighlight] = []

    for exp, hits in top_experience[:2]:
        highlights.append(
            RecruiterHighlight(
                title=f"{exp.role or 'Experience'}{f' at {exp.company}' if exp.company else ''}",
                reason=f"Directly matches {', '.join(hits[:4])} — moved to top of Experience.",
                kind="experience",
            )
        )

    for proj, hits in top_projects[:2]:
        highlights.append(
            RecruiterHighlight(
                title=proj.title or "Key Project",
                reason=f"Showcases {', '.join(hits[:4])}{' with live/repo link' if (proj.link or proj.githubLink) else ''}.",
                kind="project",
            )
        )

    if matched_kws:
        highlights.append(
            RecruiterHighlight(
                title=f"{len(matched_kws)} Target Keywords Matched",
                reason=f"Strong overlap in {', '.join(matched_kws[:6])}.",
                kind="skills",
            )
        )

    if len(highlights) < 3 and req.resume.education:
        edu = req.resume.education[0]
        if edu.degree.strip():
            score_txt = f" ({edu.scoreType}: {edu.score})" if edu.score.strip() else ""
            highlights.append(
                RecruiterHighlight(
                    title=f"{edu.degree} {edu.branch}".strip(),
                    reason=f"{edu.college or 'Academic background'}{score_txt}.",
                    kind="education",
                )
            )

    if len(highlights) < 5 and req.resume.certifications:
        cert = req.resume.certifications[0]
        if cert.name.strip():
            highlights.append(
                RecruiterHighlight(
                    title=cert.name,
                    reason=f"Verified credential{f' from {cert.issuer}' if cert.issuer else ''}.",
                    kind="certification",
                )
            )

    return highlights[:5]


def _build_rule_based_objective(
    req: TailorRequest,
    merged_skills: SkillsGroup,
    matched_kws: List[str],
    top_project_title: str = "",
) -> str:
    role = (req.targetRole or req.resume.targetRole or "Software Engineer").strip()
    company = (req.targetCompany or req.resume.targetCompany).strip()
    edu = req.resume.education[0] if req.resume.education else None

    degree_phrase = "Motivated student"
    if edu and edu.degree.strip():
        branch = f" in {edu.branch.strip()}" if edu.branch.strip() else ""
        yr = f" ({edu.graduationYear.strip()})" if edu.graduationYear.strip() else ""
        degree_phrase = f"Motivated {edu.degree.strip()}{branch} student{yr}"

    # Prioritize matched JD skills first, then student's top skills
    all_student_skills = (
        merged_skills.languages[:3]
        + merged_skills.frameworks[:3]
        + merged_skills.tools[:2]
    )
    prioritized_skills = _dedupe_preserve(matched_kws[:4] + all_student_skills)[:5]
    skills_phrase = ", ".join(prioritized_skills) if prioritized_skills else "modern software engineering technologies"

    company_clause = f" at {company}" if company else ""
    project_clause = (
        f", demonstrated through projects like {top_project_title}"
        if top_project_title.strip()
        else ""
    )

    return (
        f"{degree_phrase} seeking the {role} role{company_clause}. "
        f"Hands-on experience with {skills_phrase}{project_clause}. "
        f"Focused on shipping clean, measurable solutions and collaborating effectively in fast-paced engineering teams."
    )


async def _call_gemini(prompt: str, api_key: str, model: str) -> str:
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {"temperature": 0.4, "responseMimeType": "application/json"},
    }
    async with httpx.AsyncClient(timeout=20.0) as client:
        resp = await client.post(url, params={"key": api_key}, json=payload)
        resp.raise_for_status()
        data = resp.json()
    return data["candidates"][0]["content"]["parts"][0]["text"]


async def _call_openai(prompt: str, api_key: str, model: str) -> str:
    url = "https://api.openai.com/v1/chat/completions"
    headers = {"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"}
    payload = {
        "model": model,
        "temperature": 0.4,
        "response_format": {"type": "json_object"},
        "messages": [
            {"role": "system", "content": "You are an expert ATS resume coach for university students. Return strict JSON."},
            {"role": "user", "content": prompt},
        ],
    }
    async with httpx.AsyncClient(timeout=20.0) as client:
        resp = await client.post(url, headers=headers, json=payload)
        resp.raise_for_status()
        data = resp.json()
    return data["choices"][0]["message"]["content"]


async def tailor_resume(req: TailorRequest) -> TailorResponse:
    """JD-driven tailoring: extract keywords, reorder most relevant projects/experience, generate objective & highlights."""
    settings = get_settings()
    updated = req.resume.model_copy(deep=True)
    if req.targetRole.strip():
        updated.targetRole = req.targetRole.strip()
    if req.targetCompany.strip():
        updated.targetCompany = req.targetCompany.strip()

    merged_skills, added_skills = _merge_skills(updated.skills, req.newSkills)

    # Merge new certifications
    existing_certs = {c.name.lower().strip() for c in updated.certifications}
    for cert_name in req.newCertifications:
        cn = cert_name.strip()
        if cn and cn.lower() not in existing_certs:
            updated.certifications.append(CertificationItem(id=uuid.uuid4().hex[:10], name=cn))
            existing_certs.add(cn.lower())

    updated.skills = merged_skills

    # 1. Extract JD/role keywords
    target_kws_with_cat, has_jd = extract_target_keywords(updated.targetRole, req.jobDescription)
    all_target_kws = [kw for kw, _ in target_kws_with_cat]

    # 2. Reorder projects & experience by JD relevance (and reorder bullets inside each!)
    reordered_projects, top_projects = _reorder_projects(updated.projects, all_target_kws)
    reordered_experience, top_experience = _reorder_experience(updated.experience, all_target_kws)
    updated.projects = reordered_projects
    updated.experience = reordered_experience

    # 3. Compute matched & missing skills against the updated resume
    resume_blob = " ".join(
        [
            updated.objective,
            *merged_skills.languages,
            *merged_skills.frameworks,
            *merged_skills.tools,
            *merged_skills.softSkills,
            *[t for p in updated.projects for t in ([p.title] + p.techStack + p.bullets)],
            *[t for e in updated.experience for t in ([e.role, e.company] + e.bullets)],
            *[c.name for c in updated.certifications],
        ]
    )
    matched_kws: List[str] = []
    missing_skills: List[SuggestedSkillItem] = []
    for kw, cat in target_kws_with_cat:
        if _kw_pattern(kw).search(resume_blob):
            matched_kws.append(kw)
        else:
            missing_skills.append(SuggestedSkillItem(name=kw, category=cat))

    top_proj_title = top_projects[0][0].title if top_projects else (updated.projects[0].title if updated.projects else "")
    fallback_objective = _build_rule_based_objective(req, merged_skills, matched_kws, top_proj_title)
    recruiter_highlights = _build_recruiter_highlights(top_projects, top_experience, matched_kws, merged_skills, req)

    tips = [
        "Start project and internship bullets with strong action verbs (Built, Reduced, Automated, Deployed).",
        "Add measurable numbers wherever possible (e.g., latency reduced by 30%, 500+ active users).",
        "Add clickable GitHub & Live Demo links on your top projects so recruiters can verify your work.",
        "Keep the resume to one clean page for student and intern applications.",
    ]
    if missing_skills:
        tips.insert(
            0,
            f"Missing {'JD' if has_jd else 'role'} keywords you can add honestly: {', '.join(m.name for m in missing_skills[:5])}.",
        )
    if top_projects:
        tips.insert(0, f"Reordered '{top_projects[0][0].title}' to the top because it matches the most target keywords.")

    # Optional LLM tailoring (only when API key is configured in .env)
    if settings.ai_configured:
        prompt = f"""
Tailor the following student resume for the target role "{updated.targetRole or 'Software Engineer'}" at "{updated.targetCompany or 'Target Company'}".
New skills: {", ".join(req.newSkills) or "None"}
Matched JD keywords: {", ".join(matched_kws) or "None"}
Top matching project: {top_proj_title or "None"}
Job Description: {req.jobDescription or "Not provided"}

Current Objective: {updated.objective}
Current Skills: {json.dumps(merged_skills.model_dump())}
Education: {json.dumps([e.model_dump() for e in updated.education[:2]])}

Respond strictly as JSON with these keys:
{{
  "suggestedObjective": "2-3 sentence ATS-friendly career objective tailored to the role and company",
  "addedKeywords": ["keyword1", "keyword2"],
  "tips": ["actionable tip 1", "actionable tip 2", "actionable tip 3"],
  "improvedBulletsNote": "short note on how to strengthen experience/project bullets"
}}
""".strip()
        try:
            if settings.ai_provider == "gemini":
                raw = await _call_gemini(prompt, settings.gemini_api_key, settings.gemini_model)
                provider = f"gemini:{settings.gemini_model}"
            else:
                raw = await _call_openai(prompt, settings.openai_api_key, settings.openai_model)
                provider = f"openai:{settings.openai_model}"

            parsed = json.loads(raw)
            suggested_obj = str(parsed.get("suggestedObjective") or fallback_objective).strip()
            updated.objective = suggested_obj
            return TailorResponse(
                mode="ai",
                provider=provider,
                suggestedObjective=suggested_obj,
                suggestedSkills=merged_skills,
                improvedBulletsNote=str(parsed.get("improvedBulletsNote") or "Quantify impact in each bullet point."),
                addedKeywords=_dedupe_preserve(added_skills + list(parsed.get("addedKeywords") or [])),
                matchedKeywords=matched_kws,
                missingSkills=missing_skills[:12],
                reorderedProjectIds=[p.id for p in updated.projects],
                reorderedExperienceIds=[e.id for e in updated.experience],
                recruiterHighlights=recruiter_highlights,
                tips=list(parsed.get("tips") or tips)[:5],
                resume=updated,
            )
        except Exception:
            pass

    updated.objective = fallback_objective
    return TailorResponse(
        mode="rule-based",
        provider="smart-fallback",
        suggestedObjective=fallback_objective,
        suggestedSkills=merged_skills,
        improvedBulletsNote="Tip: Pair every bullet with an action verb + tech used + measurable outcome.",
        addedKeywords=_dedupe_preserve(added_skills + [m.name for m in missing_skills[:6]]),
        matchedKeywords=matched_kws,
        missingSkills=missing_skills[:12],
        reorderedProjectIds=[p.id for p in updated.projects],
        reorderedExperienceIds=[e.id for e in updated.experience],
        recruiterHighlights=recruiter_highlights,
        tips=tips[:5],
        resume=updated,
    )
