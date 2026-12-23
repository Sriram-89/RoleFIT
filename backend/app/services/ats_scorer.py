"""Transparent, deterministic ATS scoring & JD keyword extraction engine (zero API cost)."""

from __future__ import annotations

import re
from typing import Dict, List, Tuple

from app.schemas import (
    AtsCategoryScore,
    AtsScoreResponse,
    ResumeData,
    SkillCategory,
    SuggestedSkillItem,
)

# Comprehensive student-tech keyword catalog mapped to exact resume skill categories
KEYWORD_CATALOG: List[Tuple[str, SkillCategory]] = [
    # Languages
    ("Python", "languages"),
    ("Java", "languages"),
    ("JavaScript", "languages"),
    ("TypeScript", "languages"),
    ("C++", "languages"),
    ("C#", "languages"),
    ("Go", "languages"),
    ("Golang", "languages"),
    ("Rust", "languages"),
    ("Kotlin", "languages"),
    ("Swift", "languages"),
    ("PHP", "languages"),
    ("Ruby", "languages"),
    ("Scala", "languages"),
    ("SQL", "languages"),
    ("HTML", "languages"),
    ("HTML5", "languages"),
    ("CSS", "languages"),
    ("CSS3", "languages"),
    ("Bash", "languages"),
    ("Shell Scripting", "languages"),
    ("Dart", "languages"),
    ("MATLAB", "languages"),
    # Frameworks & AI/ML Libraries
    ("React", "frameworks"),
    ("Next.js", "frameworks"),
    ("Vue.js", "frameworks"),
    ("Angular", "frameworks"),
    ("Svelte", "frameworks"),
    ("Node.js", "frameworks"),
    ("Express.js", "frameworks"),
    ("FastAPI", "frameworks"),
    ("Django", "frameworks"),
    ("Flask", "frameworks"),
    ("Spring Boot", "frameworks"),
    ("GraphQL", "frameworks"),
    ("REST API", "frameworks"),
    ("REST APIs", "frameworks"),
    ("Tailwind CSS", "frameworks"),
    ("Bootstrap", "frameworks"),
    ("Redux", "frameworks"),
    ("Flutter", "frameworks"),
    ("React Native", "frameworks"),
    ("TensorFlow", "frameworks"),
    ("PyTorch", "frameworks"),
    ("Keras", "frameworks"),
    ("Scikit-learn", "frameworks"),
    ("Pandas", "frameworks"),
    ("NumPy", "frameworks"),
    ("OpenCV", "frameworks"),
    ("Plotly", "frameworks"),
    ("Matplotlib", "frameworks"),
    ("Seaborn", "frameworks"),
    ("LangChain", "frameworks"),
    ("LLM", "frameworks"),
    ("RAG", "frameworks"),
    ("NLP", "frameworks"),
    ("Machine Learning", "frameworks"),
    ("Deep Learning", "frameworks"),
    ("Generative AI", "frameworks"),
    ("Computer Vision", "frameworks"),
    ("Streamlit", "frameworks"),
    ("SQLAlchemy", "frameworks"),
    ("Prisma", "frameworks"),
    ("Jest", "frameworks"),
    ("Pytest", "frameworks"),
    ("Playwright", "frameworks"),
    ("Selenium", "frameworks"),
    ("Cypress", "frameworks"),
    # Tools, Databases, Cloud, DevOps & Analytics
    ("Git", "tools"),
    ("GitHub", "tools"),
    ("GitLab", "tools"),
    ("Docker", "tools"),
    ("Kubernetes", "tools"),
    ("Jenkins", "tools"),
    ("GitHub Actions", "tools"),
    ("CI/CD", "tools"),
    ("AWS", "tools"),
    ("Azure", "tools"),
    ("GCP", "tools"),
    ("Google Cloud", "tools"),
    ("Firebase", "tools"),
    ("Supabase", "tools"),
    ("Vercel", "tools"),
    ("Netlify", "tools"),
    ("Render", "tools"),
    ("Linux", "tools"),
    ("PostgreSQL", "tools"),
    ("MySQL", "tools"),
    ("MongoDB", "tools"),
    ("Redis", "tools"),
    ("SQLite", "tools"),
    ("Oracle", "tools"),
    ("DynamoDB", "tools"),
    ("Elasticsearch", "tools"),
    ("Kafka", "tools"),
    ("Nginx", "tools"),
    ("Postman", "tools"),
    ("Swagger", "tools"),
    ("Figma", "tools"),
    ("Jira", "tools"),
    ("Excel", "tools"),
    ("Power BI", "tools"),
    ("Tableau", "tools"),
    ("Jupyter", "tools"),
    ("Terraform", "tools"),
    ("Ansible", "tools"),
    ("Microservices", "tools"),
    ("System Design", "tools"),
    ("Data Structures", "tools"),
    ("Algorithms", "tools"),
    ("OOP", "tools"),
    ("DBMS", "tools"),
    ("Operating Systems", "tools"),
    ("Computer Networks", "tools"),
    ("ETL", "tools"),
    ("Data Visualization", "tools"),
    ("Statistics", "tools"),
    ("OAuth", "tools"),
    ("JWT", "tools"),
    ("Ollama", "tools"),
    ("UI/UX", "tools"),
    ("Responsive Design", "tools"),
    # Soft Skills & Methodologies
    ("Agile", "softSkills"),
    ("Scrum", "softSkills"),
    ("Communication", "softSkills"),
    ("Leadership", "softSkills"),
    ("Teamwork", "softSkills"),
    ("Collaboration", "softSkills"),
    ("Problem Solving", "softSkills"),
    ("Analytical Thinking", "softSkills"),
    ("Time Management", "softSkills"),
    ("Adaptability", "softSkills"),
    ("Attention to Detail", "softSkills"),
    ("Stakeholder Management", "softSkills"),
    ("Critical Thinking", "softSkills"),
]

# Fallback benchmark keywords when user has not pasted a JD yet
ROLE_DEFAULT_KEYWORDS: List[Tuple[List[str], List[str]]] = [
    (["frontend", "front-end", "ui", "react"], ["JavaScript", "TypeScript", "React", "HTML5", "CSS3", "Tailwind CSS", "REST APIs", "Git", "Responsive Design", "Figma"]),
    (["backend", "back-end", "api", "server"], ["Python", "Java", "SQL", "FastAPI", "Node.js", "REST APIs", "PostgreSQL", "Docker", "Git", "System Design"]),
    (["data analyst", "analytics", "bi"], ["SQL", "Python", "Excel", "Power BI", "Tableau", "Pandas", "Statistics", "Data Visualization", "ETL", "Communication"]),
    (["machine learning", "ml", "ai", "data science"], ["Python", "Machine Learning", "PyTorch", "TensorFlow", "Scikit-learn", "Pandas", "NumPy", "SQL", "LLM", "Git"]),
    (["cloud", "devops", "sre"], ["Linux", "Docker", "Kubernetes", "AWS", "CI/CD", "GitHub Actions", "Terraform", "Python", "Git", "Nginx"]),
    (["mobile", "android", "ios", "flutter"], ["Flutter", "Dart", "React Native", "Kotlin", "Swift", "Firebase", "REST APIs", "Git", "SQLite"]),
    (["software", "sde", "developer", "engineer", "intern"], ["Python", "Java", "JavaScript", "SQL", "Data Structures", "Algorithms", "Git", "REST APIs", "Problem Solving", "Agile"]),
]

ACTION_VERBS = {
    "built", "developed", "created", "implemented", "designed", "engineered", "integrated",
    "automated", "optimized", "reduced", "increased", "improved", "led", "managed",
    "collaborated", "analyzed", "trained", "constructed", "architected", "launched",
    "maintained", "authored", "conducted", "spearheaded", "streamlined", "delivered",
    "deployed", "accelerated", "migrated", "refactored", "shipped", "scaled", "resolved",
    "orchestrated", "mentored", "coordinated", "tested", "validated", "visualized",
}

ROLE_STOP_WORDS = {
    "a", "an", "the", "and", "or", "for", "at", "in", "of", "to", "with", "as", "is", "are",
    "be", "on", "by", "from", "role", "job", "position", "opening", "intern", "internship",
    "fresher", "trainee", "junior", "senior", "associate", "graduate", "entry", "level",
}

METRIC_RE = re.compile(r"\b\d+(?:\.\d+)?(?:\s*%|\+|\s*x\b|\s*ms\b|\s*s\b|\s*hrs?\b|\s*hours?\b|\s*users?\b|\s*students?\b|\s*days?\b|\s*k\b|\s*m\b)|\$\d+", re.I)
STRAY_ARTIFACT_RE = re.compile(r"[\ue000-\uf8ff]|\$|\bin\s+LinkedIn\b|\bplat-\s*\n", re.I)


def _kw_pattern(keyword: str) -> re.Pattern[str]:
    esc = re.escape(keyword)
    # Use flexible boundaries so C++, C#, Node.js, CI/CD, UI/UX match cleanly
    left = r"(?<![A-Za-z0-9])"
    right = r"(?![A-Za-z0-9])"
    return re.compile(rf"{left}{esc}{right}", re.I)


def build_resume_corpus(resume: ResumeData) -> str:
    """Flatten resume text across skills, projects, experience, objective, education, certs & achievements."""
    parts: List[str] = [
        resume.targetRole,
        resume.objective,
        *resume.skills.languages,
        *resume.skills.frameworks,
        *resume.skills.tools,
        *resume.skills.softSkills,
        *resume.achievements,
    ]
    for e in resume.education:
        parts.extend([e.degree, e.branch, e.college])
    for exp in resume.experience:
        parts.extend([exp.role, exp.company, *exp.bullets])
    for p in resume.projects:
        parts.extend([p.title, *p.techStack, *p.bullets])
    for c in resume.certifications:
        parts.extend([c.name, c.issuer])
    return "\n".join(x for x in parts if x and x.strip())


def extract_target_keywords(target_role: str, job_description: str) -> Tuple[List[Tuple[str, SkillCategory]], bool]:
    """Extract target keywords from JD text; falls back to role-preset benchmarks if JD is blank."""
    combined_jd = job_description.strip()
    catalog_map: Dict[str, SkillCategory] = {name.lower(): cat for name, cat in KEYWORD_CATALOG}
    found: List[Tuple[str, SkillCategory]] = []
    seen = set()

    if combined_jd:
        for kw, cat in KEYWORD_CATALOG:
            if _kw_pattern(kw).search(combined_jd):
                key = kw.lower()
                # Avoid double-counting REST API when REST APIs is already matched
                if key == "rest api" and "rest apis" in seen:
                    continue
                if key == "rest apis" and "rest api" in seen:
                    continue
                if key == "html" and "html5" in seen:
                    continue
                if key == "css" and "css3" in seen:
                    continue
                if key not in seen:
                    seen.add(key)
                    found.append((kw, cat))
        # Also pull explicit role keywords if JD text is very short
        if len(found) >= 3:
            return found[:24], True

    # Fallback: merge with role benchmark keywords
    role_lower = (target_role or "").lower()
    preset_kws = ROLE_DEFAULT_KEYWORDS[-1][1]
    for triggers, kws in ROLE_DEFAULT_KEYWORDS:
        if any(t in role_lower for t in triggers):
            preset_kws = kws
            break

    for kw in preset_kws:
        key = kw.lower()
        if key not in seen:
            seen.add(key)
            found.append((kw, catalog_map.get(key, "tools")))

    return found[:18], bool(combined_jd)


def score_resume_ats(resume: ResumeData, target_role: str = "", job_description: str = "") -> AtsScoreResponse:
    """Compute a transparent, weighted 0–100 ATS score with matched/missing keywords and concrete fixes."""
    effective_role = (target_role or resume.targetRole or "").strip()
    corpus = build_resume_corpus(resume)
    corpus_lower = corpus.lower()

    target_kws, has_jd = extract_target_keywords(effective_role, job_description)
    matched: List[str] = []
    missing_items: List[SuggestedSkillItem] = []

    for kw, cat in target_kws:
        if _kw_pattern(kw).search(corpus):
            matched.append(kw)
        else:
            missing_items.append(SuggestedSkillItem(name=kw, category=cat))

    fixes: List[str] = []

    # --- 1. Keyword / Skill Match (40 pts) ---
    total_kws = max(len(target_kws), 1)
    kw_ratio = len(matched) / total_kws
    kw_pts = min(40, round(kw_ratio * 40))
    kw_detail = (
        f"{len(matched)}/{len(target_kws)} {'JD' if has_jd else 'role benchmark'} keywords matched."
    )
    if missing_items:
        top_missing = ", ".join(m.name for m in missing_items[:4])
        fixes.append(f"Add relevant missing keywords honestly (e.g., {top_missing}) to Skills or Projects.")
    if not has_jd:
        fixes.append("Paste the Job Description or recruitment notification for an exact JD keyword match.")

    # --- 2. Section Completeness (20 pts) ---
    sec_pts = 0
    pi = resume.personalInfo
    if pi.firstName.strip() and pi.email.strip() and pi.phone.strip():
        sec_pts += 4
    else:
        fixes.append("Fill in your full name, email, and phone number in Contact Info.")

    links_present = sum(1 for u in (pi.linkedin, pi.github, pi.portfolio) if u.strip())
    if links_present >= 2:
        sec_pts += 3
    elif links_present == 1:
        sec_pts += 2
        fixes.append("Add both your LinkedIn and GitHub/Portfolio URLs for higher recruiter trust.")
    else:
        fixes.append("Add clickable LinkedIn, GitHub, and Portfolio links in your contact bar.")

    if len(resume.objective.strip()) >= 35:
        sec_pts += 3
    else:
        fixes.append("Add a concise 2–3 sentence Career Objective tailored to your target role.")

    if any(e.degree.strip() or e.college.strip() for e in resume.education):
        sec_pts += 4
    else:
        fixes.append("Add your Education details (degree, college, graduation year, CGPA/percentage).")

    total_skills = (
        len(resume.skills.languages)
        + len(resume.skills.frameworks)
        + len(resume.skills.tools)
        + len(resume.skills.softSkills)
    )
    if total_skills >= 6:
        sec_pts += 3
    elif total_skills >= 1:
        sec_pts += 1
        fixes.append("List at least 6–10 relevant technical skills grouped cleanly.")
    else:
        fixes.append("Add a Skills section so ATS scanners can index your tech stack.")

    has_proj = any(p.title.strip() for p in resume.projects)
    has_exp = any(e.role.strip() or e.company.strip() for e in resume.experience)
    if has_proj and has_exp:
        sec_pts += 3
    elif has_proj or has_exp:
        sec_pts += 2
        if not has_proj:
            fixes.append("Add 1–2 technical projects with Live Demo or GitHub links.")
    else:
        fixes.append("Include at least 2 strong Projects or Experience entries.")

    sec_detail = f"{sec_pts}/20 core sections & professional links complete."

    # --- 3. Action Verbs & Impact Metrics (15 pts) ---
    all_bullets = [
        b.strip()
        for b in (
            [b for e in resume.experience for b in e.bullets]
            + [b for p in resume.projects for b in p.bullets]
        )
        if b.strip()
    ]
    if not all_bullets:
        impact_pts = 0
        impact_detail = "No experience or project bullet points found."
        fixes.append("Add action-oriented bullet points describing what you built and the measurable impact.")
    else:
        verb_hits = sum(
            1 for b in all_bullets
            if re.match(r"^[A-Za-z]+", b) and re.match(r"^[A-Za-z]+", b).group(0).lower() in ACTION_VERBS
        )
        metric_hits = sum(1 for b in all_bullets if METRIC_RE.search(b))
        verb_score = round((verb_hits / len(all_bullets)) * 8)
        metric_score = min(7, round((metric_hits / max(min(len(all_bullets), 5), 1)) * 7))
        impact_pts = min(15, verb_score + metric_score)
        impact_detail = f"{verb_hits}/{len(all_bullets)} bullets start with action verbs; {metric_hits} include metrics."
        if verb_hits < len(all_bullets) * 0.6:
            fixes.append("Start more bullets with strong action verbs (Built, Automated, Engineered, Reduced).")
        if metric_hits < 2:
            fixes.append("Quantify impact in at least 2 bullets (e.g., '30% faster', '400+ users', '6 hrs saved').")

    # --- 4. Role & Title Alignment (15 pts) ---
    role_pts = 0
    if not effective_role:
        role_pts = 6
        role_detail = "Set a Target Role to measure title alignment."
        fixes.append("Enter a Target Job Role (e.g., 'Full-Stack Developer Intern') for targeted alignment scoring.")
    else:
        role_tokens = [
            w for w in re.findall(r"[A-Za-z0-9+#.]+", effective_role.lower())
            if len(w) >= 2 and w not in ROLE_STOP_WORDS
        ]
        # Keep meaningful tokens even if short ("ml", "ai", "ui", "bi")
        if not role_tokens:
            role_tokens = [w for w in re.findall(r"[A-Za-z0-9+#.]+", effective_role.lower()) if len(w) >= 2]
        obj_lower = resume.objective.lower()
        exact_in_obj = effective_role.lower() in obj_lower
        token_hits_obj = sum(1 for t in role_tokens if t in obj_lower)
        token_hits_all = sum(1 for t in role_tokens if t in corpus_lower)

        if exact_in_obj:
            role_pts = 15
        elif role_tokens:
            obj_ratio = token_hits_obj / len(role_tokens)
            all_ratio = token_hits_all / len(role_tokens)
            role_pts = min(15, round(obj_ratio * 10 + all_ratio * 5))
        else:
            role_pts = 10

        role_detail = f"Target role '{effective_role}' alignment scored {role_pts}/15."
        if role_pts < 12:
            fixes.append(f"Mention '{effective_role}' explicitly in the first sentence of your Career Objective.")

    # --- 5. ATS Formatting Hygiene (10 pts) ---
    word_count = len(re.findall(r"\S+", corpus))
    hygiene_pts = 10
    if STRAY_ARTIFACT_RE.search(corpus):
        hygiene_pts -= 3
        fixes.append("Remove stray PDF artifacts, '$' math symbols, or icon characters from your text.")
    if word_count < 120:
        hygiene_pts -= 4
        fixes.append("Resume looks brief — aim for 250–650 words for a strong 1-page student resume.")
    elif word_count > 900:
        hygiene_pts -= 2
        fixes.append("Resume is quite dense (>900 words) — trim bullets to keep it crisp and 1-page friendly.")
    elif word_count < 200:
        hygiene_pts -= 2
    # Check for overly long wall-of-text bullets
    long_bullets = sum(1 for b in all_bullets if len(b.split()) > 42)
    if long_bullets > 0:
        hygiene_pts -= min(2, long_bullets)
        fixes.append("Split bullets longer than ~40 words into crisp, scannable 1–2 line achievements.")
    hygiene_pts = max(0, hygiene_pts)
    hygiene_detail = f"{word_count} words · clean single-column ATS structure."

    total = max(0, min(100, kw_pts + sec_pts + impact_pts + role_pts + hygiene_pts))
    if total >= 85:
        grade = "Excellent"
    elif total >= 72:
        grade = "Strong"
    elif total >= 55:
        grade = "Good"
    else:
        grade = "Needs Work"

    breakdown = [
        AtsCategoryScore(key="keywords", label="Keyword & Skill Match", earned=kw_pts, max=40, detail=kw_detail),
        AtsCategoryScore(key="sections", label="Section Completeness", earned=sec_pts, max=20, detail=sec_detail),
        AtsCategoryScore(key="impact", label="Action Verbs & Impact", earned=impact_pts, max=15, detail=impact_detail),
        AtsCategoryScore(key="alignment", label="Role & Title Alignment", earned=role_pts, max=15, detail=role_detail),
        AtsCategoryScore(key="hygiene", label="ATS Formatting Hygiene", earned=hygiene_pts, max=10, detail=hygiene_detail),
    ]

    return AtsScoreResponse(
        totalScore=total,
        grade=grade,
        hasJobDescription=has_jd,
        breakdown=breakdown,
        matchedKeywords=matched,
        missingKeywords=[m.name for m in missing_items],
        missingSkills=missing_items[:12],
        actionableFixes=fixes[:6],
        wordCount=word_count,
    )
