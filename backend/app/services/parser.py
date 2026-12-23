"""Resume parser for PDF (coordinate-aware PyMuPDF + pdfplumber fallback) and DOCX (python-docx)."""

from __future__ import annotations

import io
import re
import uuid
from datetime import datetime, timezone
from typing import Dict, List, Optional, Tuple

from app.schemas import (
    CertificationItem,
    EducationItem,
    ExperienceItem,
    PersonalInfo,
    ProjectItem,
    ResumeData,
    SkillsGroup,
)

# --- Known skill dictionaries for intelligent categorization ---
KNOWN_LANGUAGES = {
    "python", "java", "javascript", "typescript", "c", "c++", "c#", "go", "golang",
    "rust", "kotlin", "swift", "php", "ruby", "scala", "r", "sql", "html", "html5",
    "css", "css3", "bash", "shell", "powershell", "dart", "matlab", "perl", "groovy",
}

KNOWN_FRAMEWORKS = {
    "react", "react.js", "reactjs", "next.js", "nextjs", "vue", "vue.js", "angular",
    "svelte", "node.js", "nodejs", "express", "express.js", "fastapi", "django",
    "flask", "spring", "spring boot", "springboot", "hibernate", "asp.net", ".net",
    "tailwind", "tailwind css", "tailwindcss", "bootstrap", "material ui", "mui",
    "redux", "graphql", "tensorflow", "pytorch", "keras", "scikit-learn", "sklearn",
    "pandas", "numpy", "opencv", "langchain", "flutter", "react native", "jest",
    "pytest", "junit", "selenium", "cypress", "playwright", "prisma", "mongoose",
    "sqlalchemy", "vite", "webpack", "streamlit", "plotly", "matplotlib", "seaborn",
}

KNOWN_TOOLS = {
    "git", "github", "gitlab", "bitbucket", "docker", "kubernetes", "k8s", "jenkins",
    "github actions", "ci/cd", "aws", "azure", "gcp", "google cloud", "firebase",
    "supabase", "vercel", "netlify", "render", "heroku", "linux", "ubuntu", "unix",
    "mysql", "postgresql", "postgres", "mongodb", "redis", "sqlite", "oracle",
    "dynamodb", "elasticsearch", "kafka", "rabbitmq", "nginx", "postman", "swagger",
    "figma", "jira", "notion", "confluence", "vs code", "vscode", "intellij",
    "eclipse", "pycharm", "excel", "power bi", "powerbi", "tableau", "jupyter",
    "colab", "terraform", "ansible", "prometheus", "grafana", "maven", "gradle",
    "npm", "pnpm", "yarn", "pip", "rest api", "rest apis", "microservices", "oauth",
}

KNOWN_SOFT_SKILLS = {
    "communication", "teamwork", "leadership", "problem solving", "problem-solving",
    "critical thinking", "time management", "adaptability", "collaboration",
    "analytical", "analytical thinking", "presentation", "mentoring", "agile",
    "scrum", "ownership", "self-motivated", "attention to detail", "creativity",
    "decision making", "conflict resolution", "project management", "public speaking",
}

# --- Section heading patterns ---
SECTION_PATTERNS: List[Tuple[str, re.Pattern[str]]] = [
    (
        "objective",
        re.compile(
            r"^(career\s+)?(objective|summary|profile|about(\s+me)?|professional\s+summary|executive\s+summary)\s*:?$",
            re.I,
        ),
    ),
    (
        "education",
        re.compile(
            r"^(education|academic(\s+background|\s+details|\s+qualifications)?|qualifications|scholastic\s+achievements?)\s*:?$",
            re.I,
        ),
    ),
    (
        "skills",
        re.compile(
            r"^(technical\s+|core\s+|key\s+)?(skills|competencies|technologies|tech\s+stack|tools\s*(&|and)\s*technologies|programming\s+skills|skills\s*(&|and)\s*tools)\s*:?$",
            re.I,
        ),
    ),
    (
        "experience",
        re.compile(
            r"^(work\s+|professional\s+|relevant\s+|industry\s+|internship\s+)?(experience|internships?|employment(\s+history)?|work\s+history)\s*:?$",
            re.I,
        ),
    ),
    (
        "projects",
        re.compile(
            r"^(academic\s+|personal\s+|key\s+|selected\s+|technical\s+|relevant\s+)?(projects?|project\s+work)\s*:?$",
            re.I,
        ),
    ),
    (
        "certifications",
        re.compile(
            r"^(certifications?|certificates?|licenses?\s*(&|and)\s*certifications?|courses?\s*(&|and)\s*certifications?|online\s+courses?|training\s*(&|and)\s*certifications?)\s*:?$",
            re.I,
        ),
    ),
    (
        "achievements",
        re.compile(
            r"^(leadership(\s*(&|and|/)\s*(extracurricu\s*lars?|extracurricu\s*lar\s+activities|activities|involvement|honors?|awards?|achievements?))?|"
            r"extracurricu\s*lar(\s+activities)?(\s*(&|and|/)\s*(leadership|achievements?|activities|awards?))?|"
            r"co-?curricular(\s+activities)?|"
            r"achievements?(\s*(&|and|/)\s*(awards?|honors?|leadership|extracurricu\s*lars?|activities))?|"
            r"honors?(\s*(&|and|/)\s*(awards?)?)?|awards?|activities|publications?|involvement|campus\s+involvement|"
            r"positions?\s+of\s+responsibility|volunteer(ing)?(\s+experience)?)$",
            re.I,
        ),
    ),
]

# Kerning-tolerant trailing/embedded section headings that PDFs occasionally glue onto a bullet end
EMBEDDED_HEADING_PATTERNS: List[Tuple[str, re.Pattern[str]]] = [
    ("achievements", re.compile(r"\s+(leadership\s*(?:&|and|/)\s*extracurricu\s*lar(?:s|\s+activities)?)\s*:?\s*$", re.I)),
    ("achievements", re.compile(r"\s+(extracurricu\s*lar(?:s|\s+activities)?(?:\s*(?:&|and|/)\s*leadership)?)\s*:?\s*$", re.I)),
    ("achievements", re.compile(r"\s+(positions?\s+of\s+responsibility)\s*:?\s*$", re.I)),
    ("achievements", re.compile(r"\s+(honors?\s*(?:&|and)\s*awards?)\s*:?\s*$", re.I)),
    ("certifications", re.compile(r"\s+(licenses?\s*(?:&|and)\s*certifications?|certifications?)\s*:?\s*$", re.I)),
    ("skills", re.compile(r"\s+(technical\s+skills)\s*:?\s*$", re.I)),
    ("experience", re.compile(r"\s+((?:work|professional|relevant)\s+experience|experience|internships?)\s*:?\s*$", re.I)),
    ("projects", re.compile(r"\s+((?:academic|personal|key|technical)\s+projects|projects)\s*:?\s*$", re.I)),
    ("education", re.compile(r"\s+(education)\s*:?\s*$", re.I)),
]

BULLET_CHARS = "\u2022\u2023\u25E6\u2043\u2219\u25AA\u25CF\u25CB\u25B8\u25B9\u25BA\u00B7\u2013\u2014\\-\\*•▪◦‣·–—►▸"
BULLET_RE = re.compile(rf"^[{BULLET_CHARS}]\s*")
STRICT_BULLET_RE = re.compile(r"^[\u2022\u2023\u25E6\u2043\u2219\u25AA\u25CF\u25CB\u25B8\u25B9\u25BA\u00B7•▪◦‣·►▸\-\*]\s+")
EMAIL_RE = re.compile(r"[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}")
PHONE_RE = re.compile(r"(?:(?:\+?\d{1,3}[\s.\-]?)?(?:\(?\d{3,5}\)?[\s.\-]?)?\d{3,5}[\s.\-]?\d{4,5})")

# Strict URL regex: only matches explicit http(s)/www OR known web TLDs — NEVER tech names like Next.js or file.py
_WEB_TLDS = r"(?:com|in|io|dev|app|org|net|co|ai|tech|me|edu|gov|info|xyz|site|online)"
URL_RE = re.compile(
    r"(?:"
    r"https?://[^\s|,;)]+"
    r"|www\.[A-Za-z0-9\-]+(?:\.[A-Za-z0-9\-]+)+(?:/[^\s|,;)]*)?"
    rf"|\b[A-Za-z0-9\-]+(?:\.[A-Za-z0-9\-]+)*\.{_WEB_TLDS}(?:/[^\s|,;)]*)?(?![A-Za-z0-9_\-])"
    r")",
    re.I,
)
TECH_EXT_RE = re.compile(
    r"\.(?:js|ts|jsx|tsx|mjs|cjs|py|css|scss|html|json|yaml|yml|xml|md|sql|java|cpp|cc|c|h|go|rs|php|rb|swift|kt|dart|vue|svelte|pdf|docx)$",
    re.I,
)

# Common leadership role keywords for recognizing short role/subtitle lines under an org header
ROLE_WORD_RE = re.compile(
    r"\b(coordinator|co-?ordinator|member|core\s+member|lead|leader|head|president|vice\s+president|"
    r"secretary|treasurer|volunteer|organizer|organiser|ambassador|mentor|representative|captain|"
    r"director|manager|editor|executive|officer|intern|fellow|chair|co-?chair|founder|co-?founder)\b",
    re.I,
)

# Supports: MM/YYYY - MM/YYYY, MM/YYYY - Present, Jan 2024 - May 2025, 2022 - 2026, 2024 - Present, Expected 2026, 2025
_SINGLE_DATE = (
    r"(?:"
    r"(?:0?[1-9]|1[0-2])/(?:19|20)\d{2}"
    r"|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s*(?:19|20)\d{2}"
    r"|Expected\s+(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s*)?(?:19|20)\d{2}"
    r"|(?:19|20)\d{2}"
    r")"
)
_END_DATE = rf"(?:{_SINGLE_DATE}|Present|Current|Ongoing|Now)"
YEAR_RANGE_RE = re.compile(
    rf"(?<!\d){_SINGLE_DATE}(?:\s*(?:[-–—]|to)\s*{_END_DATE})?(?!\d)",
    re.I,
)
PURE_DATE_RE = re.compile(
    rf"^\s*{_SINGLE_DATE}(?:\s*(?:[-–—]|to)\s*{_END_DATE})?\s*$",
    re.I,
)

SCORE_RE = re.compile(
    r"(?:CGPA|GPA|Percentage|Percent|Marks|Grade|Aggregate)\s*[:\-]?\s*(\d{1,3}(?:\.\d{1,2})?\s*(?:/\s*(?:10(?:\.0)?|4(?:\.0)?|100)|%)?)"
    r"|(\d\.\d{1,2}\s*/\s*(?:10(?:\.0)?|4(?:\.0)?))"
    r"|(\d{2}(?:\.\d{1,2})?\s*%)",
    re.I,
)
DEGREE_RE = re.compile(
    r"\b(B\.?\s*Tech|B\.?\s*E\.?|M\.?\s*Tech|M\.?\s*E\.?|B\.?\s*Sc|M\.?\s*Sc|B\.?\s*S\.?|M\.?\s*S\.?|BCA|MCA|BBA|MBA|B\.?\s*Com|M\.?\s*Com|"
    r"Bachelor(?:'s)?|Master(?:'s)?|Associate(?:'s)?|Diploma|Ph\.?\s*D|Intermediate|High\s+School|XII|12th|10th|SSC|HSC|CBSE|ICSE)\b",
    re.I,
)
TECH_LABEL_RE = re.compile(r"^(tech(\s+stack)?|technologies|stack|tools(\s*(&|and)\s*technologies)?|built\s+with)\s*:\s*", re.I)
COLLEGE_KEYWORD_RE = re.compile(
    r"\b(university|college|institute|school|academy|iit|nit|iiit|bits|vit|srm|mit|stanford|polytechnic)\b",
    re.I,
)
ACTION_VERB_START_RE = re.compile(
    r"^(built|developed|created|implemented|designed|engineered|integrated|achieved|used|deployed|"
    r"automated|optimized|reduced|increased|improved|led|managed|collaborated|analyzed|trained|"
    r"constructed|architected|launched|maintained|authored|conducted|spearheaded|streamlined|delivered)\b",
    re.I,
)
LIGATURE_MAP = {
    "\ufb00": "ff",
    "\ufb01": "fi",
    "\ufb02": "fl",
    "\ufb03": "ffi",
    "\ufb04": "ffl",
    "\ufb05": "st",
    "\ufb06": "st",
    "\u00ad": "",   # soft hyphen
    "\u200b": "",   # zero-width space
    "\u200c": "",
    "\u200d": "",
    "\ufeff": "",
}
PUA_RE = re.compile(r"[\ue000-\uf8ff]")


def _uid() -> str:
    return uuid.uuid4().hex[:10]


def _sanitize_fragment(text: str) -> str:
    """Clean stray PDF icon artifacts, ligatures, and LaTeX math delimiters from text."""
    if not text:
        return ""
    for src, dst in LIGATURE_MAP.items():
        text = text.replace(src, dst)
    # Remove Private Use Area icon glyphs (FontAwesome, Material Icons, etc.)
    text = PUA_RE.sub(" ", text)
    # Replace common LaTeX inline bullet / separator artifacts
    text = re.sub(r"\$\s*\\?(?:bullet|cdot|mid|\|)\s*\$", " • ", text, flags=re.I)
    # Strip stray LaTeX/math delimiter '$'
    text = text.replace("$", "")
    # Replace non-breaking spaces and tabs
    text = text.replace("\xa0", " ").replace("\t", " ")
    # Remove common PDF icon text remnants before platform names (e.g. "in LinkedIn", "ï LinkedIn", "in | LinkedIn")
    text = re.sub(r"(?:^|(?<=[\s|•·]))(?:in|ï|î|ð)\s+(?=LinkedIn\b)", "", text, flags=re.I)
    text = re.sub(r"(?:^|(?<=[\s|•·]))(?:in)\s+(?=linkedin\.com)", "", text, flags=re.I)
    text = re.sub(r"(?:^|(?<=[\s|•·]))(?:gh|octo|§)\s+(?=GitHub\b)", "", text, flags=re.I)
    # Collapse duplicate separators and spaces
    text = re.sub(r"\s*\|\s*(?:\|\s*)+", " | ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def _clean_line(line: str) -> str:
    return _sanitize_fragment(line)


def _dehyphenate_multiline(text: str) -> str:
    """Stitch words broken across lines with a trailing hyphen (e.g., 'plat-\\nforms' -> 'platforms')."""
    # Normalize CRLF
    text = text.replace("\r\n", "\n").replace("\r", "\n")
    # Preserve real hyphenated compound words only when followed by uppercase or known break;
    # for standard line-wrap breaks like 'plat-\nforms' or 'integra-\ntion', stitch directly.
    text = re.sub(r"([A-Za-z])-\s*\n\s*([a-z])", r"\1\2", text)
    return text


def _stitch_text_fragments(prev: str, nxt: str) -> str:
    """Join a wrapped continuation line onto the previous text, fixing trailing hyphenation."""
    prev_s = prev.rstrip()
    nxt_s = nxt.lstrip()
    if not prev_s:
        return nxt_s
    if not nxt_s:
        return prev_s
    # Fix line-break hyphenation: "plat-" + "forms" -> "platforms"
    if re.search(r"[A-Za-z]-$", prev_s) and re.match(r"^[a-z]", nxt_s):
        return prev_s[:-1] + nxt_s
    return f"{prev_s} {nxt_s}"


def _strip_bullet(line: str) -> str:
    return BULLET_RE.sub("", line).strip()


def _is_bullet(line: str) -> bool:
    stripped = line.lstrip()
    if STRICT_BULLET_RE.match(stripped):
        return True
    # Also detect bullet character glued right next to a word (e.g. "•Built")
    return bool(re.match(r"^[\u2022\u2023\u25E6\u2043\u2219\u25AA\u25CF\u25CB\u25B8\u25B9\u25BA\u00B7•▪◦‣·►▸]", stripped))


def _dedupe_preserve(items: List[str]) -> List[str]:
    seen = set()
    out: List[str] = []
    for item in items:
        cleaned = item.strip()
        if not cleaned:
            continue
        key = cleaned.lower()
        if key not in seen:
            seen.add(key)
            out.append(cleaned)
    return out


def _looks_like_location(text: str) -> bool:
    t = text.strip()
    if not t or len(t) > 48:
        return False
    if re.search(r"\b(remote|hybrid|onsite|on-site)\b", t, re.I):
        return True
    return bool(re.match(r"^[A-Za-z.\s]+,\s*[A-Za-z.\s]{2,20}$", t))


def _extract_urls(text: str) -> List[str]:
    """Extract real web URLs only, explicitly ignoring tech extensions like .js, .ts, .py, .css."""
    urls: List[str] = []
    for m in URL_RE.finditer(text):
        candidate = m.group(0).rstrip(".,;:")
        if "@" in candidate:
            continue
        # Reject email-like fragments or tech/code extensions (Next.js, Node.js, app.tsx, etc.)
        bare = re.sub(r"^https?://", "", candidate, flags=re.I)
        if not candidate.lower().startswith(("http://", "https://", "www.")) and TECH_EXT_RE.search(bare):
            continue
        if TECH_EXT_RE.search(bare.split("/", 1)[0]):
            continue
        urls.append(candidate)
    return urls


def _looks_like_tech_stack_line(line: str) -> bool:
    """Detect short comma-separated tech stack lines under a project title (e.g., 'Python, LLM, Ollama')."""
    cleaned = _strip_bullet(line).strip()
    if not cleaned or "," not in cleaned:
        return False
    if len(cleaned) > 78 or cleaned.endswith("."):
        return False
    if ACTION_VERB_START_RE.match(cleaned):
        return False
    if PURE_DATE_RE.match(cleaned):
        return False
    tokens = [t.strip() for t in cleaned.split(",") if t.strip()]
    if len(tokens) < 2 or len(tokens) > 10:
        return False
    # Every token in a tech stack line is a concise label (1–4 words, <= 28 chars)
    return all(1 <= len(tok.split()) <= 4 and len(tok) <= 28 for tok in tokens)


def _looks_like_role_subtitle(line: str) -> bool:
    """Detect short 1–3 word role lines directly under a leadership org name (e.g. 'Coordinator', 'Member')."""
    cleaned = _strip_bullet(line).strip(" ,|-–—()")
    if not cleaned or cleaned.endswith("."):
        return False
    if "|" in cleaned or _extract_date_from_line(cleaned)[0]:
        return False
    words = cleaned.split()
    if not (1 <= len(words) <= 3):
        return False
    if ACTION_VERB_START_RE.match(cleaned):
        return False
    return bool(ROLE_WORD_RE.search(cleaned))


def _looks_like_role_or_header_line(line: str) -> bool:
    """Detect whether an un-bulleted line is a new entry header (job/project/degree/leadership + date/org)."""
    if not line or _is_bullet(line):
        return False
    if TECH_LABEL_RE.match(line):
        return False
    if _looks_like_tech_stack_line(line):
        return False
    # Only treat date presence as a header signal when the date is at line-end or after a '|' separator
    date_str, _ = _extract_date_from_line(line)
    if date_str:
        return True
    if "|" in line:
        parts = [p.strip() for p in line.split("|") if p.strip()]
        if len(parts) >= 2 and len(line) <= 120:
            if not (line.endswith(".") and len(line) > 75):
                return True
    if (" — " in line or " – " in line) and len(line) <= 105 and not line.endswith("."):
        return True
    return False


def _extract_date_from_line(line: str) -> Tuple[Optional[str], str]:
    """Extract a date ONLY when it appears at the end of a line, standalone, or in a '|'-separated segment.

    Never extracts a 4-digit year appearing mid-phrase inside a company or project name
    (e.g., 'Godavari Pushkaralu 2027 Pilgrim Information Portal').
    """
    stripped = line.strip()
    if not stripped:
        return None, line

    # 1. Check pipe-separated segments (prefer rightmost segment matching a pure date)
    if "|" in stripped:
        segments = [seg.strip() for seg in stripped.split("|")]
        for idx in range(len(segments) - 1, -1, -1):
            seg = segments[idx].strip(" ()")
            if PURE_DATE_RE.match(seg):
                date_str = re.sub(r"\s*[-–—]\s*", " - ", seg)
                remaining = [s for j, s in enumerate(segments) if j != idx and s.strip()]
                return date_str, " | ".join(remaining).strip(" ,|-–—()")

    # 2. Check anchored end-of-line date (e.g., "Software Engineer 01/2026 - 05/2026" or "Project (2025)")
    end_re = re.compile(
        rf"(?:^|[\s(\[,–—\-])({_SINGLE_DATE}(?:\s*(?:[-–—]|to)\s*{_END_DATE})?)\s*\)?\s*$",
        re.I,
    )
    m = end_re.search(stripped)
    if m:
        raw_date = m.group(1).strip()
        date_str = re.sub(r"\s*[-–—]\s*", " - ", raw_date)
        remainder = stripped[: m.start(1)].rstrip(" ,|-–—([")
        return date_str, remainder.strip()

    return None, line


def categorize_skills(raw_skills: List[str]) -> SkillsGroup:
    """Categorize a flat list of skills into languages, frameworks, tools, softSkills."""
    group = SkillsGroup()
    for skill in _dedupe_preserve(raw_skills):
        lower = skill.lower().strip()
        if lower in KNOWN_LANGUAGES:
            group.languages.append(skill)
        elif lower in KNOWN_FRAMEWORKS:
            group.frameworks.append(skill)
        elif lower in KNOWN_SOFT_SKILLS:
            group.softSkills.append(skill)
        elif lower in KNOWN_TOOLS:
            group.tools.append(skill)
        else:
            if any(w in lower for w in ("skill", "communication", "leader", "team", "manage", "solve", "think", "collab")):
                group.softSkills.append(skill)
            elif any(w in lower for w in ("js", "react", "spring", "django", "flask", "api", "boot")):
                group.frameworks.append(skill)
            else:
                group.tools.append(skill)
    group.languages = _dedupe_preserve(group.languages)
    group.frameworks = _dedupe_preserve(group.frameworks)
    group.tools = _dedupe_preserve(group.tools)
    group.softSkills = _dedupe_preserve(group.softSkills)
    return group


def _extract_pdf_lines_pymupdf(data: bytes, y_tolerance: float = 5.0) -> str:
    """Extract PDF text in true visual reading order by sorting span bboxes by (y, x)."""
    import fitz  # PyMuPDF

    doc = fitz.open(stream=data, filetype="pdf")
    all_lines: List[str] = []

    try:
        for page in doc:
            page_dict = page.get_text("dict")
            fragments: List[Tuple[float, float, float, float, str]] = []

            for block in page_dict.get("blocks", []):
                if block.get("type", 0) != 0:
                    continue
                for line in block.get("lines", []):
                    for span in line.get("spans", []):
                        raw = span.get("text", "")
                        if not raw or not raw.strip():
                            continue
                        cleaned = _sanitize_fragment(raw)
                        if not cleaned:
                            continue
                        x0, y0, x1, y1 = span.get("bbox", (0.0, 0.0, 0.0, 0.0))
                        y_mid = (y0 + y1) / 2.0
                        fragments.append((y_mid, x0, x1, y0, cleaned))

            if not fragments:
                continue

            # Sort primarily by vertical midpoint, then left-to-right x0
            fragments.sort(key=lambda item: (item[0], item[1]))

            # Cluster fragments on the same visual line within y_tolerance (~5pt)
            rows: List[Tuple[float, List[Tuple[float, float, str]]]] = []
            for y_mid, x0, x1, _y0, txt in fragments:
                placed = False
                if rows and abs(y_mid - rows[-1][0]) <= y_tolerance:
                    # Update running average y_mid slightly to avoid drift
                    row_y, items = rows[-1]
                    items.append((x0, x1, txt))
                    new_y = (row_y * (len(items) - 1) + y_mid) / len(items)
                    rows[-1] = (new_y, items)
                    placed = True
                if not placed:
                    rows.append((y_mid, [(x0, x1, txt)]))

            # Reconstruct each logical line left-to-right
            for _row_y, items in rows:
                items.sort(key=lambda it: it[0])
                parts: List[str] = []
                prev_x1: Optional[float] = None
                for x0, x1, txt in items:
                    if not parts:
                        parts.append(txt)
                    else:
                        gap = x0 - (prev_x1 if prev_x1 is not None else x0)
                        prev_txt = parts[-1]
                        # Large horizontal gap = visual column split (e.g., left title & right-aligned date)
                        if gap >= 22.0 and not BULLET_RE.fullmatch(prev_txt.strip()) and prev_txt not in ("|", "•"):
                            if not prev_txt.endswith("|") and not txt.startswith("|"):
                                parts.append(" | ")
                            else:
                                parts.append(" ")
                            parts.append(txt)
                        elif re.fullmatch(r"[\u2022\u2023\u25E6\u2043\u2219\u25AA\u25CF\u25CB\u25B8\u25B9\u25BA\u00B7•▪◦‣·►▸\-\*]", prev_txt.strip()):
                            parts.append(" " + txt)
                        elif prev_txt.endswith("-") and gap < 4.0 and re.match(r"^[a-z]", txt):
                            parts[-1] = prev_txt[:-1] + txt
                        else:
                            parts.append(" " + txt)
                    prev_x1 = max(prev_x1 or x1, x1)

                line_str = _sanitize_fragment("".join(parts))
                if line_str:
                    all_lines.append(line_str)
    finally:
        doc.close()

    return _dehyphenate_multiline("\n".join(all_lines)).strip()


def extract_text_from_pdf(data: bytes) -> Tuple[str, str, List[str]]:
    """Extract readable text from PDF bytes using coordinate-aware PyMuPDF, falling back to pdfplumber."""
    warnings: List[str] = []
    text = ""
    parser_used = "PyMuPDF (coordinate-sorted)"

    try:
        text = _extract_pdf_lines_pymupdf(data, y_tolerance=5.0)
    except Exception as exc:
        warnings.append(f"PyMuPDF extraction failed ({exc}); tried pdfplumber fallback.")
        text = ""

    if len(text) < 40:
        try:
            import pdfplumber

            pages_text = []
            with pdfplumber.open(io.BytesIO(data)) as pdf:
                for page in pdf.pages:
                    extracted = page.extract_text(x_tolerance=2, y_tolerance=4, layout=True)
                    if extracted:
                        pages_text.append(extracted)
            fallback_text = _dehyphenate_multiline("\n".join(pages_text))
            fallback_lines = [_sanitize_fragment(l) for l in fallback_text.splitlines() if _sanitize_fragment(l)]
            joined = "\n".join(fallback_lines).strip()
            if len(joined) > len(text):
                text = joined
                parser_used = "pdfplumber"
        except Exception as exc:
            warnings.append(f"pdfplumber extraction failed ({exc}).")

    if len(text) < 20:
        warnings.append(
            "Very little selectable text was found. If this is a scanned image PDF, please review and fill in the fields manually."
        )

    return text, parser_used, warnings


def extract_text_from_docx(data: bytes) -> Tuple[str, str, List[str]]:
    """Extract readable text from DOCX bytes using python-docx (paragraphs + tables)."""
    from docx import Document
    from docx.oxml.table import CT_Tbl
    from docx.oxml.text.paragraph import CT_P
    from docx.table import Table
    from docx.text.paragraph import Paragraph

    warnings: List[str] = []
    doc = Document(io.BytesIO(data))
    lines: List[str] = []

    for child in doc.element.body.iterchildren():
        if isinstance(child, CT_P):
            para = Paragraph(child, doc)
            text = _clean_line(para.text)
            if text:
                pPr = para._p.pPr
                is_list = pPr is not None and pPr.numPr is not None
                if is_list and not _is_bullet(text):
                    lines.append(f"• {text}")
                else:
                    lines.append(text)
        elif isinstance(child, CT_Tbl):
            table = Table(child, doc)
            for row in table.rows:
                cells = [_clean_line(c.text) for c in row.cells if _clean_line(c.text)]
                deduped = _dedupe_preserve(cells)
                if deduped:
                    lines.append(" | ".join(deduped))

    for section in doc.sections:
        for header_para in section.header.paragraphs:
            ht = _clean_line(header_para.text)
            if ht and ht not in lines[:5]:
                lines.insert(0, ht)

    full_text = _dehyphenate_multiline("\n".join(lines)).strip()
    if len(full_text) < 20:
        warnings.append("The uploaded DOCX contained very little text. Please verify the parsed sections below.")

    return full_text, "python-docx", warnings


def _detect_heading(line: str) -> Optional[str]:
    candidate = re.sub(r"^[#*\-=_:\s|•]+|[#*\-=_:\s|•]+$", "", line).strip()
    if not candidate or len(candidate) > 56:
        return None
    if len(candidate.split()) > 6:
        return None
    if YEAR_RANGE_RE.search(candidate):
        return None
    for section_name, pattern in SECTION_PATTERNS:
        if pattern.match(candidate):
            return section_name
    return None


def _split_embedded_heading(line: str) -> Optional[Tuple[str, str]]:
    """Split a section header glued onto the end of a previous bullet (e.g., '...user experience Leadership & Extracurricu lar')."""
    for section_name, pattern in EMBEDDED_HEADING_PATTERNS:
        m = pattern.search(line)
        if m:
            before = line[: m.start()].strip(" |-•·")
            if before:
                return before, section_name
    return None


def _split_sections(lines: List[str]) -> Tuple[List[str], Dict[str, List[str]]]:
    header_lines: List[str] = []
    sections: Dict[str, List[str]] = {}
    current_section: Optional[str] = None

    for raw in lines:
        line = _clean_line(raw)
        if not line:
            continue
        heading = _detect_heading(line)
        if heading:
            current_section = heading
            sections.setdefault(heading, [])
            continue

        # Check for a kerning-split section header glued onto the end of a bullet/sentence
        embedded = _split_embedded_heading(line)
        if embedded:
            before_text, next_section = embedded
            if current_section is None:
                header_lines.append(before_text)
            else:
                sections.setdefault(current_section, []).append(before_text)
            current_section = next_section
            sections.setdefault(next_section, [])
            continue

        if current_section is None:
            header_lines.append(line)
        else:
            sections.setdefault(current_section, []).append(line)

    return header_lines, sections


def _parse_personal_info(header_lines: List[str], full_text: str) -> PersonalInfo:
    info = PersonalInfo()
    header_blob = "\n".join(header_lines[:8])
    search_blob = header_blob if header_blob else full_text[:600]

    email_match = EMAIL_RE.search(search_blob) or EMAIL_RE.search(full_text)
    if email_match:
        info.email = email_match.group(0).strip()

    for m in PHONE_RE.finditer(search_blob):
        digits = re.sub(r"\D", "", m.group(0))
        if 10 <= len(digits) <= 13:
            info.phone = m.group(0).strip()
            break

    for url in _extract_urls(search_blob + "\n" + full_text[:800]):
        lower = url.lower()
        if "linkedin.com" in lower and not info.linkedin:
            info.linkedin = url if url.startswith("http") else f"https://{url}"
        elif "github.com" in lower and not info.github:
            info.github = url if url.startswith("http") else f"https://{url}"
        elif not info.portfolio:
            if not any(skip in lower for skip in ("gmail.com", "yahoo.com", "outlook.com", "hotmail.com", "linkedin.com", "github.com", "drive.google", "coursera.org", "udemy.com")):
                info.portfolio = url if url.startswith("http") else f"https://{url}"

    for line in header_lines[:4]:
        if EMAIL_RE.search(line) or "linkedin" in line.lower() or "github" in line.lower():
            continue
        cleaned = re.sub(r"[^A-Za-z.\s'\-]", "", line).strip()
        words = cleaned.split()
        if 1 <= len(words) <= 4 and len(cleaned) <= 48:
            info.firstName = words[0].title() if words[0].isupper() else words[0]
            info.lastName = " ".join(w.title() if w.isupper() else w for w in words[1:])
            break

    for line in header_lines[:6]:
        if line.lower() == f"{info.firstName} {info.lastName}".strip().lower():
            continue
        parts = re.split(r"[|•·]", line)
        for part in parts:
            p = part.strip()
            if not p or EMAIL_RE.search(p) or "http" in p.lower() or "linkedin" in p.lower() or "github" in p.lower():
                continue
            digits = re.sub(r"\D", "", p)
            if len(digits) >= 7:
                continue
            if _looks_like_location(p) or ("," in p and 4 <= len(p) <= 42):
                info.location = p
                break
        if info.location:
            break

    return info


def _parse_skills(lines: List[str]) -> SkillsGroup:
    group = SkillsGroup()
    unclassified: List[str] = []

    category_map = {
        "languages": re.compile(r"^(programming\s+)?languages?\s*[:\-]\s*(.+)$", re.I),
        "frameworks": re.compile(r"^(frameworks?|libraries|frameworks?\s*(&|and|/)\s*libraries|web\s+technologies)\s*[:\-]\s*(.+)$", re.I),
        "tools": re.compile(r"^(tools?|platforms?|databases?|cloud|devops|developer\s+tools|tools?\s*(&|and|/)\s*platforms?|technologies)\s*[:\-]\s*(.+)$", re.I),
        "softSkills": re.compile(r"^(soft\s+skills?|interpersonal(\s+skills?)?|other\s+skills?)\s*[:\-]\s*(.+)$", re.I),
    }

    # Stitch wrapped skill lines onto their preceding category line when no new "Category:" label starts
    merged_lines: List[str] = []
    for raw in lines:
        line = _strip_bullet(raw)
        if not line:
            continue
        is_labeled = bool(re.match(r"^[A-Za-z &/]{3,28}\s*:\s*", line))
        if not merged_lines or is_labeled or _is_bullet(raw):
            merged_lines.append(line)
        else:
            merged_lines[-1] = _stitch_text_fragments(merged_lines[-1], line)

    for line in merged_lines:
        matched_cat = False
        for field_name, pat in category_map.items():
            m = pat.match(line)
            if m:
                val = m.group(m.lastindex or 2)
                tokens = [t.strip(" .;") for t in re.split(r"[,|;/•·]", val) if t.strip(" .;")]
                getattr(group, field_name).extend(tokens)
                matched_cat = True
                break
        if not matched_cat:
            if ":" in line and len(line.split(":", 1)[0]) < 28:
                _, rest = line.split(":", 1)
                tokens = [t.strip(" .;") for t in re.split(r"[,|;/•·]", rest) if t.strip(" .;")]
                unclassified.extend(tokens)
            else:
                tokens = [t.strip(" .;") for t in re.split(r"[,|;•·]", line) if t.strip(" .;")]
                unclassified.extend(tokens)

    auto = categorize_skills(unclassified)
    group.languages = _dedupe_preserve(group.languages + auto.languages)
    group.frameworks = _dedupe_preserve(group.frameworks + auto.frameworks)
    group.tools = _dedupe_preserve(group.tools + auto.tools)
    group.softSkills = _dedupe_preserve(group.softSkills + auto.softSkills)
    return group


def _parse_education(lines: List[str]) -> List[EducationItem]:
    items: List[EducationItem] = []
    current: Optional[EducationItem] = None

    for raw in lines:
        line = _strip_bullet(raw)
        if not line:
            continue

        # Handle standalone date line attaching to the current education entry
        if PURE_DATE_RE.match(line) and current is not None:
            if not current.graduationYear:
                current.graduationYear = re.sub(r"\s*[-–—]\s*", " - ", line.strip())
            continue

        date_str, line_wo_date = _extract_date_from_line(line)
        has_degree = bool(DEGREE_RE.search(line_wo_date))
        has_college = bool(COLLEGE_KEYWORD_RE.search(line_wo_date))
        score_match = SCORE_RE.search(line_wo_date)

        # Decide whether this line starts a new education entry
        starts_new = False
        if current is None:
            starts_new = True
        elif has_degree and current.degree:
            starts_new = True
        elif has_college and current.college and not has_degree:
            starts_new = True
        elif has_college and current.degree and current.graduationYear and date_str and not score_match:
            # Typical Overleaf format where Entry 2 starts with "College Name | Date"
            starts_new = True

        if starts_new:
            if current and (current.degree or current.college):
                items.append(current)
            current = EducationItem(id=_uid())

        assert current is not None
        if date_str and not current.graduationYear:
            current.graduationYear = date_str

        if score_match and not current.score:
            matched = score_match.group(0)
            num_match = score_match.group(1) or score_match.group(2) or score_match.group(3) or matched
            current.score = num_match.strip()
            current.scoreType = "Percentage" if "%" in matched or "percent" in matched.lower() else "CGPA"

        # Clean score substring before splitting degree/college/location
        cleaned = SCORE_RE.sub("", line_wo_date).strip(" |,:-–—")
        parts = [p.strip(" ,:-") for p in re.split(r"[|•–—]", cleaned) if p.strip(" ,:-")]

        for part in parts:
            if DEGREE_RE.search(part) and not current.degree:
                if " in " in part:
                    deg, branch = part.split(" in ", 1)
                    current.degree = deg.strip(" ,-")
                    if not current.branch:
                        current.branch = branch.strip(" ,-")
                elif "," in part and not COLLEGE_KEYWORD_RE.search(part):
                    deg, branch = part.split(",", 1)
                    current.degree = deg.strip()
                    if not current.branch:
                        current.branch = branch.strip()
                else:
                    current.degree = part
            elif COLLEGE_KEYWORD_RE.search(part) and not current.college:
                current.college = part
            elif _looks_like_location(part) and not current.location:
                current.location = part
            elif not current.college and len(part) < 90 and not current.degree:
                current.college = part
            elif not current.branch and current.degree and len(part) < 60:
                current.branch = part

    if current and (current.degree or current.college):
        items.append(current)

    return items


def _parse_experience(lines: List[str]) -> List[ExperienceItem]:
    items: List[ExperienceItem] = []
    current: Optional[ExperienceItem] = None

    for raw in lines:
        bullet = _is_bullet(raw)
        line = _strip_bullet(raw)
        if not line:
            continue

        # Attach standalone date line cleanly to current entry (never dump at bottom as bullet!)
        if PURE_DATE_RE.match(line) and current is not None:
            if not current.duration:
                current.duration = re.sub(r"\s*[-–—]\s*", " - ", line.strip())
            continue

        date_str, line_wo_date = _extract_date_from_line(line)
        is_header = (not bullet) and _looks_like_role_or_header_line(line)

        # Avoid falsely treating a wrapped bullet continuation containing a pipe or year mention,
        # OR a second header line like "CloudNova Systems | Remote" right after "Role | Date"
        if is_header and current is not None and current.bullets:
            if line.endswith(".") and not date_str:
                is_header = False
            elif ACTION_VERB_START_RE.match(line) and not date_str:
                is_header = False
        elif (
            is_header
            and current is not None
            and not current.bullets
            and current.role
            and not current.company
            and not date_str
        ):
            is_header = False

        if is_header:
            if current and (current.role or current.company or current.bullets):
                items.append(current)
            current = ExperienceItem(id=_uid())
            if date_str:
                current.duration = date_str

            parts = [p.strip() for p in re.split(r"[|–—]|\s+at\s+", line_wo_date) if p.strip()]
            if len(parts) >= 3:
                current.role = parts[0]
                current.company = parts[1]
                current.location = parts[2]
            elif len(parts) == 2:
                current.role = parts[0]
                if _looks_like_location(parts[1]) and not current.location:
                    current.location = parts[1]
                else:
                    current.company = parts[1]
            elif parts:
                current.role = parts[0]
        elif current is None:
            current = ExperienceItem(id=_uid(), role=line_wo_date or line, duration=date_str or "")
        elif bullet:
            current.bullets.append(line)
        elif not current.bullets and (not current.company or (not current.location and _looks_like_location(line_wo_date))):
            # Second header line in typical Overleaf resumes: "Company Name | City, State" or "Company | 05/2024 - 08/2024"
            if date_str and not current.duration:
                current.duration = date_str
            parts = [p.strip() for p in re.split(r"[|–—]", line_wo_date) if p.strip()]
            if len(parts) >= 2:
                if not current.company:
                    current.company = parts[0]
                if not current.location:
                    current.location = parts[1]
            elif parts:
                if _looks_like_location(parts[0]) and current.company:
                    current.location = parts[0]
                elif not current.company:
                    current.company = parts[0]
        elif current.bullets:
            # Stitch wrapped continuation line onto previous bullet!
            current.bullets[-1] = _stitch_text_fragments(current.bullets[-1], line)
        else:
            if date_str and not current.duration:
                current.duration = date_str
                if line_wo_date:
                    current.bullets.append(line_wo_date)
            else:
                current.bullets.append(line)

    if current and (current.role or current.company or current.bullets):
        items.append(current)

    return items


def _parse_projects(lines: List[str]) -> List[ProjectItem]:
    items: List[ProjectItem] = []
    current: Optional[ProjectItem] = None

    for idx, raw in enumerate(lines):
        bullet = _is_bullet(raw)
        line = _strip_bullet(raw)
        if not line:
            continue

        # Standalone date line attaches to current project
        if PURE_DATE_RE.match(line) and current is not None:
            if not current.duration:
                current.duration = re.sub(r"\s*[-–—]\s*", " - ", line.strip())
            continue

        # Explicit Tech Stack / Technologies line
        if TECH_LABEL_RE.match(line) and current is not None:
            tech_raw = TECH_LABEL_RE.sub("", line)
            tokens = [t.strip(" .;") for t in re.split(r"[,|•·]", tech_raw) if t.strip(" .;")]
            current.techStack = _dedupe_preserve(current.techStack + tokens)
            continue

        # Detect short comma-separated tech stack lines directly under a project title
        # (even if prefixed with a bullet glyph like '· Python, LLM, Ollama' or '• AI, Product Development, UI/UX')
        if (
            current is not None
            and not current.bullets
            and _looks_like_tech_stack_line(line)
        ):
            tokens = [t.strip(" .;") for t in re.split(r"[,|•·]", line) if t.strip(" .;")]
            current.techStack = _dedupe_preserve(current.techStack + tokens)
            continue

        urls = _extract_urls(line)
        date_str, line_wo_date = _extract_date_from_line(line)

        looks_like_title = False
        if not bullet:
            if current is None:
                looks_like_title = True
            elif TECH_LABEL_RE.match(line):
                looks_like_title = False
            elif _looks_like_tech_stack_line(line):
                looks_like_title = False
            elif ACTION_VERB_START_RE.match(line):
                looks_like_title = False
            elif date_str or "|" in line or " — " in line or " – " in line or bool(urls):
                # Never treat a long prose continuation ending in a period as a title
                if not (line.endswith(".") and len(line) > 70 and not date_str):
                    looks_like_title = True
            elif current.bullets:
                # Only start a new project if the line is NOT a wrapped bullet continuation:
                # - Single words like "Plotly" or lowercase continuations ALWAYS stitch into the previous bullet!
                prev_bullet = current.bullets[-1].rstrip()
                prev_ended_sentence = prev_bullet.endswith((".", "!", "?"))
                starts_lower = bool(re.match(r"^[a-z]", line))
                word_count = len(line.split())
                if (
                    prev_ended_sentence
                    and not starts_lower
                    and not prev_bullet.endswith("-")
                    and not line.endswith(".")
                ):
                    if 2 <= word_count <= 9:
                        looks_like_title = True
                    elif word_count == 1 and idx + 1 < len(lines):
                        nxt_clean = _strip_bullet(lines[idx + 1])
                        if _looks_like_tech_stack_line(nxt_clean) or TECH_LABEL_RE.match(nxt_clean):
                            looks_like_title = True

        if looks_like_title:
            if current and (current.title or current.bullets):
                items.append(current)
            current = ProjectItem(id=_uid())
            if date_str:
                current.duration = date_str

            cleaned_title_line = line_wo_date
            for u in urls:
                full_u = u if u.startswith("http") else f"https://{u}"
                if "github.com" in u.lower() and not current.githubLink:
                    current.githubLink = full_u
                elif not current.link:
                    current.link = full_u
                cleaned_title_line = cleaned_title_line.replace(u, "").strip(" |,-–—()")

            parts = [p.strip() for p in re.split(r"[|–—]", cleaned_title_line) if p.strip()]
            if parts:
                current.title = parts[0]
            if len(parts) >= 2:
                tech = TECH_LABEL_RE.sub("", ", ".join(parts[1:]))
                current.techStack = _dedupe_preserve(
                    [t.strip(" .;") for t in re.split(r"[,|•·]", tech) if t.strip(" .;")]
                )
        elif current is None:
            current = ProjectItem(id=_uid(), title=line_wo_date or line, duration=date_str or "")
        elif bullet:
            current.bullets.append(line)
        elif current.bullets:
            # Stitch wrapped continuation lines (e.g., orphaned "Plotly") onto previous bullet
            current.bullets[-1] = _stitch_text_fragments(current.bullets[-1], line)
        else:
            if date_str and not current.duration:
                current.duration = date_str
                if line_wo_date:
                    current.bullets.append(line_wo_date)
            else:
                current.bullets.append(line)

    if current and (current.title or current.bullets):
        items.append(current)

    return items


def _parse_certifications(lines: List[str]) -> List[CertificationItem]:
    items: List[CertificationItem] = []
    for raw in lines:
        bullet = _is_bullet(raw)
        line = _strip_bullet(raw)
        if not line:
            continue

        if PURE_DATE_RE.match(line) and items:
            if not items[-1].date:
                items[-1].date = re.sub(r"\s*[-–—]\s*", " - ", line.strip())
            continue

        date_str, line_wo_date = _extract_date_from_line(line)
        if not bullet and items and not date_str and "|" not in line and re.match(r"^[a-z]", line):
            # Continuation line wrapped from previous certification name
            items[-1].name = _stitch_text_fragments(items[-1].name, line)
            continue

        item = CertificationItem(id=_uid())
        if date_str:
            item.date = date_str
        parts = [p.strip() for p in re.split(r"[|–—]| - ", line_wo_date) if p.strip()]
        if parts:
            item.name = parts[0]
        if len(parts) >= 2:
            item.issuer = parts[1]
        items.append(item)
    return items


def _parse_achievements(lines: List[str]) -> List[str]:
    """Parse achievements, awards, and Leadership & Extracurricular entries.

    - Stitches wrapped continuation lines cleanly.
    - Treats short 1–3 word role lines directly under an org header (e.g. 'Coordinator' under 'GDG, ACET')
      as the entry's role/subtitle instead of emitting an orphaned bullet item.
    """
    items: List[str] = []
    last_was_header = False

    for raw in lines:
        bullet = _is_bullet(raw)
        line = _strip_bullet(raw)
        if not line:
            continue

        if PURE_DATE_RE.match(line) and items:
            date_clean = re.sub(r"\s*[-–—]\s*", " - ", line.strip())
            if date_clean not in items[-1]:
                items[-1] = f"{items[-1]} ({date_clean})"
            continue

        # Short role subtitle directly under an org header (e.g., "Coordinator" under "GDG, ACET")
        if last_was_header and items and _looks_like_role_subtitle(line):
            items[-1] = f"{items[-1]} — {line.strip()}"
            last_was_header = False
            continue

        if bullet:
            items.append(line)
            last_was_header = False
        elif not items:
            items.append(line)
            last_was_header = _looks_like_role_or_header_line(line) or (len(line.split()) <= 6 and not line.endswith("."))
        elif _looks_like_role_or_header_line(line):
            items.append(line)
            last_was_header = True
        else:
            # Stitch wrapped continuation line onto the previous achievement/leadership bullet
            items[-1] = _stitch_text_fragments(items[-1], line)
            last_was_header = False

    return _dedupe_preserve(items)


def parse_resume_text(raw_text: str, filename: str) -> ResumeData:
    """Convert raw extracted resume text into structured ResumeData."""
    normalized_text = _dehyphenate_multiline(raw_text)
    lines = [_clean_line(line) for line in normalized_text.splitlines() if _clean_line(line)]
    header_lines, sections = _split_sections(lines)

    personal_info = _parse_personal_info(header_lines, normalized_text)
    objective = " ".join(_strip_bullet(l) for l in sections.get("objective", [])).strip()
    skills = _parse_skills(sections.get("skills", []))
    education = _parse_education(sections.get("education", []))
    experience = _parse_experience(sections.get("experience", []))
    projects = _parse_projects(sections.get("projects", []))
    certifications = _parse_certifications(sections.get("certifications", []))
    achievements = _parse_achievements(sections.get("achievements", []))

    base_title = re.sub(r"\.(pdf|docx)$", "", filename, flags=re.I).strip() or "Uploaded_Resume"
    return ResumeData(
        id=str(uuid.uuid4()),
        title=base_title,
        targetRole="",
        targetCompany="",
        template="classic-minimal",
        source="uploaded",
        updatedAt=datetime.now(timezone.utc).isoformat(),
        personalInfo=personal_info,
        objective=objective,
        education=education,
        skills=skills,
        experience=experience,
        projects=projects,
        certifications=certifications,
        achievements=achievements,
    )
