"""Real ATS-friendly .docx generator for 10 templates with valid clickable OOXML hyperlinks."""

from __future__ import annotations

import io
from typing import Dict, List

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.opc.constants import RELATIONSHIP_TYPE as RT
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn
from docx.shared import Inches, Mm, Pt, RGBColor

from app.schemas import ResumeData


TEMPLATE_STYLES: Dict[str, Dict] = {
    "classic-minimal": {
        "font": "Georgia",
        "accent": RGBColor(0x1F, 0x29, 0x37),
        "accent_hex": "1F2937",
        "link_hex": "1D4ED8",
        "muted": RGBColor(0x4B, 0x55, 0x63),
        "body": RGBColor(0x11, 0x18, 0x27),
        "name_size": 20,
        "header_style": "center",
        "margin_mm": 15,
        "heading_upper": True,
        "heading_size": 10.5,
        "body_size": 9.5,
        "border_size": "6",
        "order": ["objective", "education", "skills", "experience", "projects", "certifications", "achievements"],
    },
    "modern-clean": {
        "font": "Calibri",
        "accent": RGBColor(0x1A, 0x73, 0xE8),
        "accent_hex": "1A73E8",
        "link_hex": "1A73E8",
        "muted": RGBColor(0x5F, 0x63, 0x68),
        "body": RGBColor(0x20, 0x21, 0x24),
        "name_size": 21,
        "header_style": "left",
        "margin_mm": 14,
        "heading_upper": True,
        "heading_size": 10.5,
        "body_size": 9.5,
        "border_size": "8",
        "order": ["objective", "education", "skills", "experience", "projects", "certifications", "achievements"],
    },
    "technical-compact": {
        "font": "Segoe UI",
        "accent": RGBColor(0x0F, 0x17, 0x2A),
        "accent_hex": "0F172A",
        "link_hex": "2563EB",
        "muted": RGBColor(0x47, 0x55, 0x69),
        "body": RGBColor(0x0F, 0x17, 0x2A),
        "name_size": 18,
        "header_style": "split",
        "margin_mm": 11.5,
        "heading_upper": True,
        "heading_size": 9.2,
        "body_size": 8.9,
        "border_size": "6",
        "order": ["objective", "skills", "experience", "projects", "education", "certifications", "achievements"],
    },
    "executive-slate": {
        "font": "Calibri",
        "accent": RGBColor(0x1E, 0x3A, 0x5F),
        "accent_hex": "1E3A5F",
        "link_hex": "1E40AF",
        "muted": RGBColor(0x47, 0x55, 0x69),
        "body": RGBColor(0x0F, 0x17, 0x2A),
        "name_size": 22,
        "header_style": "left-rule",
        "margin_mm": 14,
        "heading_upper": True,
        "heading_size": 10.5,
        "body_size": 9.5,
        "border_size": "12",
        "order": ["objective", "experience", "projects", "skills", "education", "certifications", "achievements"],
    },
    "fresh-graduate": {
        "font": "Calibri",
        "accent": RGBColor(0x0F, 0x76, 0x6E),
        "accent_hex": "0F766E",
        "link_hex": "0F766E",
        "muted": RGBColor(0x52, 0x52, 0x5B),
        "body": RGBColor(0x18, 0x18, 0x1B),
        "name_size": 20,
        "header_style": "left",
        "margin_mm": 14,
        "heading_upper": False,
        "heading_size": 11.0,
        "body_size": 9.4,
        "border_size": "6",
        "order": ["objective", "education", "projects", "skills", "experience", "certifications", "achievements"],
    },
    "research-academic": {
        "font": "Times New Roman",
        "accent": RGBColor(0x18, 0x18, 0x1B),
        "accent_hex": "3F3F46",
        "link_hex": "1E3A8A",
        "muted": RGBColor(0x52, 0x52, 0x5B),
        "body": RGBColor(0x11, 0x18, 0x27),
        "name_size": 19,
        "header_style": "center",
        "margin_mm": 15,
        "heading_upper": False,
        "heading_size": 11.2,
        "body_size": 9.5,
        "border_size": "4",
        "order": ["objective", "education", "projects", "experience", "certifications", "skills", "achievements"],
    },
    "startup-product": {
        "font": "Segoe UI",
        "accent": RGBColor(0x4F, 0x46, 0xE5),
        "accent_hex": "4F46E5",
        "link_hex": "4F46E5",
        "muted": RGBColor(0x64, 0x74, 0x8B),
        "body": RGBColor(0x0F, 0x17, 0x2A),
        "name_size": 21,
        "header_style": "left",
        "margin_mm": 13.5,
        "heading_upper": True,
        "heading_size": 9.8,
        "body_size": 9.3,
        "border_size": "6",
        "order": ["objective", "skills", "projects", "experience", "education", "certifications", "achievements"],
    },
    "minimalist-grid-header": {
        "font": "Calibri",
        "accent": RGBColor(0x18, 0x18, 0x1B),
        "accent_hex": "D4D4D8",
        "link_hex": "1D4ED8",
        "muted": RGBColor(0x52, 0x52, 0x5B),
        "body": RGBColor(0x18, 0x18, 0x1B),
        "name_size": 20,
        "header_style": "split",
        "margin_mm": 14,
        "heading_upper": True,
        "heading_size": 9.6,
        "body_size": 9.3,
        "border_size": "6",
        "order": ["objective", "experience", "projects", "skills", "education", "certifications", "achievements"],
    },
    "crisp-monochrome": {
        "font": "Arial",
        "accent": RGBColor(0x00, 0x00, 0x00),
        "accent_hex": "000000",
        "link_hex": "000000",
        "muted": RGBColor(0x33, 0x33, 0x33),
        "body": RGBColor(0x00, 0x00, 0x00),
        "name_size": 19,
        "header_style": "center",
        "margin_mm": 15,
        "heading_upper": True,
        "heading_size": 10.0,
        "body_size": 9.3,
        "border_size": "6",
        "order": ["objective", "education", "skills", "experience", "projects", "certifications", "achievements"],
    },
    "data-analytics": {
        "font": "Segoe UI",
        "accent": RGBColor(0x0D, 0x94, 0x88),
        "accent_hex": "0D9488",
        "link_hex": "0F766E",
        "muted": RGBColor(0x47, 0x55, 0x69),
        "body": RGBColor(0x0F, 0x17, 0x2A),
        "name_size": 20,
        "header_style": "left-rule",
        "margin_mm": 13,
        "heading_upper": True,
        "heading_size": 9.8,
        "body_size": 9.2,
        "border_size": "8",
        "order": ["objective", "skills", "projects", "experience", "certifications", "education", "achievements"],
    },
}


def _normalize_url(raw: str) -> str:
    url = raw.strip()
    if not url:
        return ""
    if url.lower().startswith(("http://", "https://", "mailto:")):
        return url
    return f"https://{url}"


def _add_hyperlink(paragraph, label: str, url: str, font_name: str, size_pt: float, color_hex: str, bold: bool = False) -> None:
    """Append a real, valid OOXML external hyperlink (`w:hyperlink`) to a paragraph."""
    href = _normalize_url(url)
    if not href:
        return
    r_id = paragraph.part.relate_to(href, RT.HYPERLINK, is_external=True)

    hyperlink = OxmlElement("w:hyperlink")
    hyperlink.set(qn("r:id"), r_id)

    new_run = OxmlElement("w:r")
    rPr = OxmlElement("w:rPr")

    rFonts = OxmlElement("w:rFonts")
    rFonts.set(qn("w:ascii"), font_name)
    rFonts.set(qn("w:hAnsi"), font_name)
    rFonts.set(qn("w:eastAsia"), font_name)
    rPr.append(rFonts)

    c = OxmlElement("w:color")
    c.set(qn("w:val"), color_hex)
    rPr.append(c)

    u = OxmlElement("w:u")
    u.set(qn("w:val"), "single")
    rPr.append(u)

    sz = OxmlElement("w:sz")
    sz.set(qn("w:val"), str(int(size_pt * 2)))
    rPr.append(sz)

    szCs = OxmlElement("w:szCs")
    szCs.set(qn("w:val"), str(int(size_pt * 2)))
    rPr.append(szCs)

    if bold:
        rPr.append(OxmlElement("w:b"))

    new_run.append(rPr)

    t = OxmlElement("w:t")
    t.text = label
    new_run.append(t)

    hyperlink.append(new_run)
    paragraph._p.append(hyperlink)


def _set_paragraph_bottom_border(paragraph, color_hex: str, size: str = "6") -> None:
    pPr = paragraph._p.get_or_add_pPr()
    pBdr = parse_xml(
        f'<w:pBdr {nsdecls("w")}>'
        f'  <w:bottom w:val="single" w:sz="{size}" w:space="2" w:color="{color_hex}"/>'
        f'</w:pBdr>'
    )
    pPr.append(pBdr)


def _set_paragraph_shading(paragraph, fill_hex: str) -> None:
    pPr = paragraph._p.get_or_add_pPr()
    shd = parse_xml(f'<w:shd {nsdecls("w")} w:val="clear" w:color="auto" w:fill="{fill_hex}"/>')
    pPr.append(shd)


def _add_right_tab_stop(paragraph, pos_inches: float) -> None:
    pPr = paragraph._p.get_or_add_pPr()
    tabs = OxmlElement("w:tabs")
    tab = OxmlElement("w:tab")
    tab.set(qn("w:val"), "right")
    tab.set(qn("w:pos"), str(int(pos_inches * 1440)))
    tabs.append(tab)
    pPr.append(tabs)


def _style_run(run, font_name: str, size_pt: float, color: RGBColor, bold: bool = False, italic: bool = False):
    run.font.name = font_name
    run._element.rPr.rFonts.set(qn("w:eastAsia"), font_name)
    run.font.size = Pt(size_pt)
    run.font.color.rgb = color
    run.bold = bold
    run.italic = italic
    return run


def _add_section_heading(doc: Document, title: str, cfg: dict) -> None:
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(8.5 if cfg["body_size"] >= 9.3 else 6.5)
    p.paragraph_format.space_after = Pt(3.0)
    p.paragraph_format.keep_with_next = True
    text = title.upper() if cfg["heading_upper"] else title
    r = p.add_run(text)
    _style_run(r, cfg["font"], cfg["heading_size"], cfg["accent"], bold=True)
    _set_paragraph_bottom_border(p, cfg["accent_hex"], size=cfg["border_size"])


def _add_bullet(doc: Document, text: str, cfg: dict) -> None:
    clean = text.strip()
    if not clean:
        return
    p = doc.add_paragraph()
    p.paragraph_format.left_indent = Inches(0.18)
    p.paragraph_format.first_line_indent = Inches(-0.11)
    p.paragraph_format.space_before = Pt(0.5)
    p.paragraph_format.space_after = Pt(1.4)
    p.paragraph_format.line_spacing = 1.12
    bullet_run = p.add_run("•  ")
    _style_run(bullet_run, cfg["font"], cfg["body_size"], cfg["accent"], bold=True)
    text_run = p.add_run(clean)
    _style_run(text_run, cfg["font"], cfg["body_size"], cfg["body"])


def _add_entry_header(doc: Document, left_bold: str, left_sub: str, right_text: str, usable_width_in: float, cfg: dict) -> None:
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(3.5)
    p.paragraph_format.space_after = Pt(1)
    p.paragraph_format.keep_with_next = True
    _add_right_tab_stop(p, usable_width_in)

    r_title = p.add_run(left_bold)
    _style_run(r_title, cfg["font"], cfg["body_size"] + 0.3, cfg["body"], bold=True)
    if left_sub:
        r_sep = p.add_run("  |  ")
        _style_run(r_sep, cfg["font"], cfg["body_size"], cfg["muted"])
        r_sub = p.add_run(left_sub)
        _style_run(r_sub, cfg["font"], cfg["body_size"], cfg["muted"], italic=True)
    if right_text:
        r_tab = p.add_run("\t" + right_text)
        _style_run(r_tab, cfg["font"], cfg["body_size"] - 0.3, cfg["muted"])


def _render_links_inline(paragraph, items: List[tuple[str, str]], cfg: dict, size_pt: float) -> None:
    for idx, (label, url) in enumerate(items):
        if idx > 0:
            r_sep = paragraph.add_run("  •  ")
            _style_run(r_sep, cfg["font"], size_pt, cfg["muted"])
        _add_hyperlink(paragraph, label, url, cfg["font"], size_pt, cfg["link_hex"])


def generate_resume_docx(resume: ResumeData) -> bytes:
    """Render ResumeData into a clean, single-column ATS-friendly A4 DOCX binary across 10 templates."""
    cfg = TEMPLATE_STYLES.get(resume.template, TEMPLATE_STYLES["classic-minimal"])

    doc = Document()

    full_name = f"{resume.personalInfo.firstName} {resume.personalInfo.lastName}".strip() or "Candidate Resume"
    doc.core_properties.title = resume.title or full_name
    doc.core_properties.author = full_name
    doc.core_properties.subject = f"Resume for {resume.targetRole}" if resume.targetRole else "Resume"

    section = doc.sections[0]
    section.page_width = Mm(210)
    section.page_height = Mm(297)
    margin = Mm(cfg["margin_mm"])
    section.left_margin = margin
    section.right_margin = margin
    section.top_margin = Mm(cfg["margin_mm"] - 1)
    section.bottom_margin = Mm(cfg["margin_mm"] - 2)
    usable_width_in = (210 - 2 * cfg["margin_mm"]) / 25.4

    normal = doc.styles["Normal"]
    normal.font.name = cfg["font"]
    normal.font.size = Pt(cfg["body_size"])
    normal.font.color.rgb = cfg["body"]

    # --- Header ---
    pi = resume.personalInfo
    align = WD_ALIGN_PARAGRAPH.CENTER if cfg["header_style"] == "center" else WD_ALIGN_PARAGRAPH.LEFT
    contact_parts = [x for x in (pi.location.strip(), pi.phone.strip(), pi.email.strip()) if x]
    profile_links: List[tuple[str, str]] = []
    if pi.linkedin.strip():
        profile_links.append(("LinkedIn", pi.linkedin.strip()))
    if pi.github.strip():
        profile_links.append(("GitHub", pi.github.strip()))
    if pi.portfolio.strip():
        profile_links.append(("Portfolio", pi.portfolio.strip()))

    p_name = doc.add_paragraph()
    p_name.alignment = align
    p_name.paragraph_format.space_before = Pt(0)
    p_name.paragraph_format.space_after = Pt(1.5)
    if cfg["header_style"] == "split":
        _add_right_tab_stop(p_name, usable_width_in)
    r_name = p_name.add_run(full_name)
    _style_run(r_name, cfg["font"], cfg["name_size"], cfg["accent"], bold=True)
    if cfg["header_style"] == "split" and contact_parts:
        r_right = p_name.add_run("\t" + "  |  ".join(contact_parts))
        _style_run(r_right, cfg["font"], cfg["body_size"] - 0.7, cfg["muted"])

    if resume.targetRole.strip() and cfg["header_style"] != "center":
        p_role = doc.add_paragraph()
        p_role.alignment = align
        p_role.paragraph_format.space_before = Pt(0)
        p_role.paragraph_format.space_after = Pt(1.5)
        r_role = p_role.add_run(resume.targetRole.strip())
        _style_run(r_role, cfg["font"], cfg["body_size"] + 0.3, cfg["muted"], bold=True)

    if cfg["header_style"] != "split" and contact_parts:
        p_contact = doc.add_paragraph()
        p_contact.alignment = align
        p_contact.paragraph_format.space_before = Pt(0)
        p_contact.paragraph_format.space_after = Pt(1.2)
        for idx, cp in enumerate(contact_parts):
            if idx > 0:
                _style_run(p_contact.add_run("  •  "), cfg["font"], cfg["body_size"] - 0.6, cfg["muted"])
            if "@" in cp and "." in cp:
                _add_hyperlink(p_contact, cp, f"mailto:{cp}", cfg["font"], cfg["body_size"] - 0.6, cfg["link_hex"])
            else:
                _style_run(p_contact.add_run(cp), cfg["font"], cfg["body_size"] - 0.6, cfg["muted"])

    if profile_links:
        p_links = doc.add_paragraph()
        p_links.alignment = align
        p_links.paragraph_format.space_before = Pt(0)
        p_links.paragraph_format.space_after = Pt(4)
        _render_links_inline(p_links, profile_links, cfg, cfg["body_size"] - 0.6)
        if cfg["header_style"] in ("left-rule", "split"):
            _set_paragraph_bottom_border(p_links, cfg["accent_hex"], size="8")
        elif resume.template == "modern-clean":
            _set_paragraph_bottom_border(p_links, "CBD5E1", size="4")
    elif cfg["header_style"] in ("left-rule", "split"):
        _set_paragraph_bottom_border(p_name, cfg["accent_hex"], size="8")

    # --- Section renderers ---
    def render_objective():
        if not resume.objective.strip():
            return
        title = "Summary" if resume.template in ("technical-compact", "executive-slate", "data-analytics") else "Career Objective"
        _add_section_heading(doc, title, cfg)
        p_obj = doc.add_paragraph()
        p_obj.paragraph_format.space_before = Pt(1)
        p_obj.paragraph_format.space_after = Pt(2)
        p_obj.paragraph_format.line_spacing = 1.15
        _style_run(p_obj.add_run(resume.objective.strip()), cfg["font"], cfg["body_size"], cfg["body"])

    def render_education():
        valid_edu = [e for e in resume.education if e.degree.strip() or e.college.strip()]
        if not valid_edu:
            return
        _add_section_heading(doc, "Education", cfg)
        for edu in valid_edu:
            left = edu.degree.strip() or edu.college.strip()
            if edu.branch.strip() and edu.degree.strip():
                left = f"{edu.degree.strip()} in {edu.branch.strip()}"
            _add_entry_header(doc, left, edu.location.strip(), edu.graduationYear.strip(), usable_width_in, cfg)

            meta_bits: List[str] = []
            if edu.college.strip() and edu.degree.strip():
                meta_bits.append(edu.college.strip())
            if edu.score.strip():
                meta_bits.append(f"{edu.scoreType}: {edu.score.strip()}")
            if meta_bits:
                p_meta = doc.add_paragraph()
                p_meta.paragraph_format.space_before = Pt(0)
                p_meta.paragraph_format.space_after = Pt(2)
                _style_run(p_meta.add_run("  •  ".join(meta_bits)), cfg["font"], cfg["body_size"] - 0.2, cfg["muted"])

    def render_skills():
        sg = resume.skills
        skill_rows = [
            ("Languages", sg.languages),
            ("Frameworks & Libraries", sg.frameworks),
            ("Tools & Platforms", sg.tools),
            ("Soft Skills", sg.softSkills),
        ]
        if not any(vals for _, vals in skill_rows):
            return
        _add_section_heading(doc, "Technical Skills", cfg)
        for label, vals in skill_rows:
            cleaned_vals = [v.strip() for v in vals if v.strip()]
            if not cleaned_vals:
                continue
            p_sk = doc.add_paragraph()
            p_sk.paragraph_format.space_before = Pt(0.5)
            p_sk.paragraph_format.space_after = Pt(1.5)
            p_sk.paragraph_format.line_spacing = 1.12
            if resume.template == "data-analytics":
                _set_paragraph_shading(p_sk, "F0FDFA")
            _style_run(p_sk.add_run(f"{label}: "), cfg["font"], cfg["body_size"], cfg["body"], bold=True)
            _style_run(p_sk.add_run(", ".join(cleaned_vals)), cfg["font"], cfg["body_size"], cfg["body"])

    def render_experience():
        valid_exp = [e for e in resume.experience if e.role.strip() or e.company.strip() or any(b.strip() for b in e.bullets)]
        if not valid_exp:
            return
        _add_section_heading(doc, "Experience & Internships", cfg)
        for exp in valid_exp:
            sub = " — ".join([x for x in [exp.company.strip(), exp.location.strip()] if x])
            _add_entry_header(doc, exp.role.strip() or "Role", sub, exp.duration.strip(), usable_width_in, cfg)
            for b in exp.bullets:
                _add_bullet(doc, b, cfg)

    def render_projects():
        valid_proj = [p for p in resume.projects if p.title.strip() or any(b.strip() for b in p.bullets)]
        if not valid_proj:
            return
        _add_section_heading(doc, "Projects", cfg)
        for proj in valid_proj:
            stack = ", ".join([s.strip() for s in proj.techStack if s.strip()])
            p_hdr = doc.add_paragraph()
            p_hdr.paragraph_format.space_before = Pt(3.5)
            p_hdr.paragraph_format.space_after = Pt(1)
            p_hdr.paragraph_format.keep_with_next = True
            _add_right_tab_stop(p_hdr, usable_width_in)

            _style_run(p_hdr.add_run(proj.title.strip() or "Project"), cfg["font"], cfg["body_size"] + 0.3, cfg["body"], bold=True)
            if stack:
                _style_run(p_hdr.add_run("  |  "), cfg["font"], cfg["body_size"], cfg["muted"])
                _style_run(p_hdr.add_run(stack), cfg["font"], cfg["body_size"] - 0.1, cfg["muted"], italic=True)

            # Inline clickable Live Demo / GitHub links right next to project title
            proj_links: List[tuple[str, str]] = []
            if proj.link.strip():
                proj_links.append(("Live Demo", proj.link.strip()))
            if proj.githubLink.strip():
                proj_links.append(("GitHub", proj.githubLink.strip()))
            if proj_links:
                _style_run(p_hdr.add_run("   "), cfg["font"], cfg["body_size"] - 0.5, cfg["muted"])
                _render_links_inline(p_hdr, proj_links, cfg, cfg["body_size"] - 0.6)

            if proj.duration.strip():
                _style_run(p_hdr.add_run("\t" + proj.duration.strip()), cfg["font"], cfg["body_size"] - 0.3, cfg["muted"])

            for b in proj.bullets:
                _add_bullet(doc, b, cfg)

    def render_certifications():
        valid_certs = [c for c in resume.certifications if c.name.strip()]
        if not valid_certs:
            return
        _add_section_heading(doc, "Certifications", cfg)
        for cert in valid_certs:
            p_c = doc.add_paragraph()
            p_c.paragraph_format.left_indent = Inches(0.18)
            p_c.paragraph_format.first_line_indent = Inches(-0.11)
            p_c.paragraph_format.space_before = Pt(0.5)
            p_c.paragraph_format.space_after = Pt(1.5)
            _add_right_tab_stop(p_c, usable_width_in)
            _style_run(p_c.add_run("•  "), cfg["font"], cfg["body_size"], cfg["accent"], bold=True)
            _style_run(p_c.add_run(cert.name.strip()), cfg["font"], cfg["body_size"], cfg["body"], bold=True)
            if cert.issuer.strip():
                _style_run(p_c.add_run(f" — {cert.issuer.strip()}"), cfg["font"], cfg["body_size"], cfg["muted"])
            if cert.link.strip():
                _style_run(p_c.add_run("  "), cfg["font"], cfg["body_size"] - 0.5, cfg["muted"])
                _add_hyperlink(p_c, "Credential", cert.link.strip(), cfg["font"], cfg["body_size"] - 0.6, cfg["link_hex"])
            if cert.date.strip():
                _style_run(p_c.add_run("\t" + cert.date.strip()), cfg["font"], cfg["body_size"] - 0.4, cfg["muted"])

    def render_achievements():
        valid_ach = [a.strip() for a in resume.achievements if a.strip()]
        if not valid_ach:
            return
        _add_section_heading(doc, "Achievements & Extracurriculars", cfg)
        for ach in valid_ach:
            _add_bullet(doc, ach, cfg)

    renderers = {
        "objective": render_objective,
        "education": render_education,
        "skills": render_skills,
        "experience": render_experience,
        "projects": render_projects,
        "certifications": render_certifications,
        "achievements": render_achievements,
    }
    for key in cfg["order"]:
        renderers[key]()

    buf = io.BytesIO()
    doc.save(buf)
    buf.seek(0)
    return buf.read()
