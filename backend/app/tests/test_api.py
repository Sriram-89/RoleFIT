"""Smoke tests for TailorCV FastAPI endpoints."""

from __future__ import annotations

import io
from docx import Document
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def _make_sample_docx() -> bytes:
    doc = Document()
    doc.add_paragraph("Sriram Reddy")
    doc.add_paragraph("Hyderabad, India | +91 9876543210 | sriram@example.com | linkedin.com/in/sriram | github.com/sriram")
    doc.add_paragraph("CAREER OBJECTIVE")
    doc.add_paragraph("Computer Science student passionate about building scalable web apps.")
    doc.add_paragraph("EDUCATION")
    doc.add_paragraph("B.Tech in Computer Science | 2026")
    doc.add_paragraph("NIT Warangal | CGPA: 8.9/10")
    doc.add_paragraph("SKILLS")
    doc.add_paragraph("Languages: Python, JavaScript, TypeScript, SQL")
    doc.add_paragraph("Frameworks: React, FastAPI, Tailwind CSS")
    doc.add_paragraph("Tools: Git, Docker, PostgreSQL")
    doc.add_paragraph("PROJECTS")
    doc.add_paragraph("SmartResume Builder | React, FastAPI, Docker | 2026")
    doc.add_paragraph("• Built an ATS-friendly resume tailoring tool serving 200+ students.")
    doc.add_paragraph("CERTIFICATIONS")
    doc.add_paragraph("AWS Certified Cloud Practitioner | Amazon | 2025")
    buf = io.BytesIO()
    doc.save(buf)
    buf.seek(0)
    return buf.read()


def test_health() -> None:
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"


def test_parse_docx_and_roundtrip_generate() -> None:
    docx_bytes = _make_sample_docx()
    res = client.post(
        "/api/parse-resume",
        files={"file": ("Sriram_Resume.docx", docx_bytes, "application/vnd.openxmlformats-officedocument.wordprocessingml.document")},
    )
    assert res.status_code == 200
    payload = res.json()
    assert payload["fileType"] == "docx"
    assert payload["resume"]["personalInfo"]["firstName"] == "Sriram"
    assert payload["resume"]["personalInfo"]["email"] == "sriram@example.com"
    assert "Python" in payload["resume"]["skills"]["languages"]
    assert len(payload["resume"]["projects"]) >= 1

    # Generate DOCX from parsed resume and confirm it opens validly in python-docx
    gen = client.post("/api/generate-docx", json=payload["resume"])
    assert gen.status_code == 200
    assert gen.headers["content-type"] == "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    reopened = Document(io.BytesIO(gen.content))
    full_text = "\n".join(p.text for p in reopened.paragraphs)
    assert "Sriram Reddy" in full_text
    assert "SmartResume Builder" in full_text


def test_tailor_fallback() -> None:
    res = client.post(
        "/api/tailor-resume",
        json={
            "resume": {
                "personalInfo": {"firstName": "Sriram", "lastName": "Reddy"},
                "education": [{"degree": "B.Tech", "branch": "CSE", "graduationYear": "2026"}],
                "skills": {"languages": ["Python"], "frameworks": ["React"], "tools": [], "softSkills": []},
            },
            "targetRole": "Software Engineer Intern",
            "targetCompany": "TCS",
            "newSkills": ["FastAPI", "Docker", "Communication"],
            "newCertifications": ["TCS iON Career Edge"],
        },
    )
    assert res.status_code == 200
    body = res.json()
    assert body["mode"] in ("rule-based", "ai")
    assert "Software Engineer Intern" in body["suggestedObjective"]
    assert "TCS" in body["suggestedObjective"]
    assert "FastAPI" in body["suggestedSkills"]["frameworks"]
    assert "Docker" in body["suggestedSkills"]["tools"]
    assert "Communication" in body["suggestedSkills"]["softSkills"]


def test_parse_pdf_and_all_docx_templates() -> None:
    import fitz

    doc = fitz.open()
    page = doc.new_page()
    sample = (
        "Ananya Sharma\n"
        "Bengaluru, India | +91 9123456789 | ananya@example.com | github.com/ananya\n"
        "SUMMARY\n"
        "Final-year student skilled in data analytics and Python.\n"
        "EDUCATION\n"
        "B.Tech in Information Technology | 2026\n"
        "VIT Vellore | CGPA: 9.1/10\n"
        "TECHNICAL SKILLS\n"
        "Python, SQL, Power BI, React, Git, Teamwork\n"
        "EXPERIENCE\n"
        "Data Analyst Intern | FinCorp | May 2025 - Jul 2025\n"
        "- Automated weekly KPI reports using Python and SQL.\n"
    )
    page.insert_text((50, 60), sample, fontsize=11)
    pdf_bytes = doc.tobytes()
    doc.close()

    res = client.post(
        "/api/parse-resume",
        files={"file": ("Ananya_Resume.pdf", pdf_bytes, "application/pdf")},
    )
    assert res.status_code == 200
    payload = res.json()
    assert payload["fileType"] == "pdf"
    assert "PyMuPDF" in payload["parserUsed"] or payload["parserUsed"] == "pdfplumber"
    assert payload["resume"]["personalInfo"]["email"] == "ananya@example.com"
    assert "Python" in payload["resume"]["skills"]["languages"]

    for tpl in ("classic-minimal", "modern-clean", "technical-compact"):
        resume_data = {**payload["resume"], "template": tpl}
        gen = client.post("/api/generate-docx", json=resume_data)
        assert gen.status_code == 200
        reopened = Document(io.BytesIO(gen.content))
        assert any("Ananya Sharma" in p.text for p in reopened.paragraphs)


def test_parse_overleaf_style_pdf() -> None:
    """Regression test matching LaTeX/Overleaf PDFs with right-aligned dates, stray glyphs, wrapped bullets & Leadership."""
    import fitz

    doc = fitz.open()
    page = doc.new_page(width=595, height=842)

    # Header with icon artifact ("in LinkedIn") and stray LaTeX "$" math delimiters
    page.insert_text((220, 48), "Sriram Reddy", fontsize=16)
    page.insert_text((70, 66), "Hyderabad, India $|$ +91 9876543210 $|$ sriram.ov@example.com $|$ in LinkedIn $|$ github.com/sriram", fontsize=8.5)

    # EDUCATION — deliberately insert right-aligned date FIRST in stream order with +1.5pt y drift
    page.insert_text((40, 100), "EDUCATION", fontsize=10.5)
    page.insert_text((455, 118.5), "08/2022 - 05/2026", fontsize=9)
    page.insert_text((40, 117), "National Institute of Technology, Warangal", fontsize=9.5)
    page.insert_text((455, 132), "CGPA: 8.85/10", fontsize=9)
    page.insert_text((40, 131), "B.Tech in Computer Science", fontsize=9)

    # TECHNICAL SKILLS (with wrapped continuation line)
    page.insert_text((40, 158), "TECHNICAL SKILLS", fontsize=10.5)
    page.insert_text((40, 174), "Languages: Python, TypeScript, SQL", fontsize=9)
    page.insert_text((40, 187), "Frameworks: React, FastAPI, Tailwind CSS,", fontsize=9)
    page.insert_text((40, 199), "Plotly", fontsize=9)

    # EXPERIENCE — right-aligned dates, location, hyphenated line breaks, wrapped bullet
    page.insert_text((40, 226), "EXPERIENCE", fontsize=10.5)
    page.insert_text((455, 243.5), "05/2025 - 07/2025", fontsize=9)
    page.insert_text((40, 242), "Software Engineering Intern", fontsize=9.5)
    page.insert_text((455, 256), "Remote", fontsize=9)
    page.insert_text((40, 256), "CloudNova Systems", fontsize=9)
    page.insert_text((48, 271), "• Built scalable cloud plat-", fontsize=9)
    page.insert_text((56, 283), "forms with CI/CD integra-", fontsize=9)
    page.insert_text((56, 295), "tion reducing deploy time by 40%.", fontsize=9)

    # PROJECTS — single orphaned word "Plotly" wrapped onto next line
    page.insert_text((40, 324), "PROJECTS", fontsize=10.5)
    page.insert_text((465, 341), "01/2026 - Present", fontsize=9)
    page.insert_text((40, 340), "Campus Analytics Dashboard | Python, FastAPI, React", fontsize=9.5)
    page.insert_text((48, 355), "• Created interactive placement charts using Pandas and", fontsize=9)
    page.insert_text((56, 367), "Plotly", fontsize=9)
    page.insert_text((48, 381), "• Reduced manual reporting effort by 6 hours weekly.", fontsize=9)

    # LEADERSHIP & EXTRACURRICULAR
    page.insert_text((40, 412), "LEADERSHIP & EXTRACURRICULAR", fontsize=10.5)
    page.insert_text((455, 429), "08/2024 - Present", fontsize=9)
    page.insert_text((40, 428), "Technical Lead, Coding Club", fontsize=9.5)
    page.insert_text((48, 443), "• Mentored 120+ freshmen across weekly DSA and web", fontsize=9)
    page.insert_text((56, 455), "development bootcamps.", fontsize=9)

    pdf_bytes = doc.tobytes()
    doc.close()

    res = client.post(
        "/api/parse-resume",
        files={"file": ("Sriram_Overleaf.pdf", pdf_bytes, "application/pdf")},
    )
    assert res.status_code == 200
    payload = res.json()
    raw = payload["rawText"]
    resume = payload["resume"]

    # 1. Text sanitization checks
    assert "$" not in raw
    assert "in LinkedIn" not in raw
    assert "platforms" in raw
    assert "integration" in raw
    assert "plat-" not in raw

    # 2. Education date & score preserved
    assert len(resume["education"]) == 1
    edu = resume["education"][0]
    assert edu["graduationYear"] == "08/2022 - 05/2026"
    assert "8.85" in edu["score"]

    # 3. Skills wrapped continuation merged cleanly
    assert "Plotly" in resume["skills"]["frameworks"]

    # 4. Experience role, company, location, date & stitched hyphenated bullet preserved
    assert len(resume["experience"]) == 1
    exp = resume["experience"][0]
    assert "Software Engineering Intern" in exp["role"]
    assert "CloudNova Systems" in exp["company"]
    assert exp["duration"] == "05/2025 - 07/2025"
    assert exp["location"] == "Remote"
    assert len(exp["bullets"]) == 1
    assert "platforms" in exp["bullets"][0]
    assert "integration" in exp["bullets"][0]

    # 5. Projects tech stack, date, and wrapped "Plotly" stitched (NOT orphaned!)
    assert len(resume["projects"]) == 1
    proj = resume["projects"][0]
    assert proj["title"] == "Campus Analytics Dashboard"
    assert proj["duration"] == "01/2026 - Present"
    assert "FastAPI" in proj["techStack"]
    assert len(proj["bullets"]) == 2
    assert proj["bullets"][0].endswith("Plotly")
    assert all(b.strip() != "Plotly" for b in proj["bullets"])

    # 6. Leadership & Extracurricular NOT dropped, mapped to achievements with stitched bullet
    assert len(resume["achievements"]) >= 2
    joined_ach = "\n".join(resume["achievements"])
    assert "Technical Lead, Coding Club" in joined_ach
    assert "08/2024 - Present" in joined_ach
    assert "web development bootcamps." in joined_ach


def test_five_real_pdf_parsing_bug_regressions() -> None:
    """Regression assertions for the 5 exact bugs spotted in real PDF resume output."""
    import fitz

    doc = fitz.open()
    page = doc.new_page(width=595, height=842)

    page.insert_text((200, 46), "Aarav Rao", fontsize=15)
    page.insert_text((80, 64), "Rajahmundry, India | +91 9000011111 | aarav@example.com", fontsize=8.5)

    # Bug 1: Year inside Experience company name (NOT a split or extracted date)
    page.insert_text((40, 96), "EXPERIENCE", fontsize=10.5)
    page.insert_text((455, 113), "01/2026 - 05/2026", fontsize=9)
    page.insert_text((40, 112), "Web Product Developer", fontsize=9.5)
    page.insert_text((455, 127), "Rajahmundry, India", fontsize=9)
    page.insert_text((40, 126), "Godavari Pushkaralu 2027 Pilgrim Information Portal", fontsize=9)
    page.insert_text((48, 141), "• Built pilgrim navigation and live crowd-update dashboards.", fontsize=9)

    # Bug 2: '.js' NOT mistaken for Live URL & 'Next.js, TypeScript, ML' stays together as techStack
    page.insert_text((40, 172), "PROJECTS", fontsize=10.5)
    page.insert_text((40, 189), "V-Cure | Next.js, TypeScript, ML", fontsize=9.5)
    page.insert_text((48, 203), "• Predicted early health risks using supervised ML models.", fontsize=9)

    # Bug 3: Project tech stack lines prefixed with bullet glyphs ('·' / '•') go to techStack, NOT bullets
    page.insert_text((40, 228), "NyayaResearch", fontsize=9.5)
    page.insert_text((48, 241), "• Python, LLM, Ollama", fontsize=9)
    page.insert_text((48, 255), "• Built a local RAG assistant for legal case retrieval.", fontsize=9)

    # Bug 4: Kerning-split header glued onto end of previous bullet ('...user experience Leadership & Extracurricu lar')
    page.insert_text((40, 280), "Bloomora", fontsize=9.5)
    page.insert_text((48, 293), "• AI, Product Development, UI/UX", fontsize=9)
    page.insert_text((48, 307), "• Designed guided onboarding flows enhancing user experience Leadership & Extracurricu lar", fontsize=9)

    # Bug 5: Short role line ('Coordinator') under org ('GDG, ACET') attaches as role/subtitle, not bullet
    page.insert_text((455, 330), "08/2024 - Present", fontsize=9)
    page.insert_text((40, 329), "GDG, ACET", fontsize=9.5)
    page.insert_text((40, 343), "Coordinator", fontsize=9)
    page.insert_text((48, 357), "• Organized hands-on cloud workshops for 250+ students.", fontsize=9)

    pdf_bytes = doc.tobytes()
    doc.close()

    res = client.post(
        "/api/parse-resume",
        files={"file": ("Real_Student_Resume.pdf", pdf_bytes, "application/pdf")},
    )
    assert res.status_code == 200
    resume = res.json()["resume"]

    # Assertion 1: Single Experience entry with year preserved inside company name
    assert len(resume["experience"]) == 1
    exp = resume["experience"][0]
    assert exp["role"] == "Web Product Developer"
    assert exp["duration"] == "01/2026 - 05/2026"
    assert exp["company"] == "Godavari Pushkaralu 2027 Pilgrim Information Portal"
    assert exp["location"] == "Rajahmundry, India"
    assert len(exp["bullets"]) == 1

    # Assertion 2: V-Cure has NO bogus Next.js link & keeps Next.js, TypeScript, ML in techStack
    assert len(resume["projects"]) == 3
    vcure = resume["projects"][0]
    assert vcure["title"] == "V-Cure"
    assert vcure["link"] == ""
    assert vcure["techStack"] == ["Next.js", "TypeScript", "ML"]
    assert all(p["title"] != "TypeScript, ML" for p in resume["projects"])

    # Assertion 3: NyayaResearch & Bloomora tech stack lines in techStack, NOT bullets
    nyaya = resume["projects"][1]
    assert nyaya["title"] == "NyayaResearch"
    assert nyaya["techStack"] == ["Python", "LLM", "Ollama"]
    assert len(nyaya["bullets"]) == 1
    assert "RAG assistant" in nyaya["bullets"][0]

    bloomora = resume["projects"][2]
    assert bloomora["title"] == "Bloomora"
    assert bloomora["techStack"] == ["AI", "Product Development", "UI/UX"]
    assert len(bloomora["bullets"]) == 1

    # Assertion 4: Glued header split cleanly off Bloomora bullet & opens achievements/leadership section
    assert "Leadership" not in bloomora["bullets"][0]
    assert "Extracurricu" not in bloomora["bullets"][0]
    assert bloomora["bullets"][0].endswith("user experience")

    # Assertion 5: 'Coordinator' attached to 'GDG, ACET' entry, NOT an orphaned bullet item
    assert len(resume["achievements"]) == 2
    assert "GDG, ACET" in resume["achievements"][0]
    assert "Coordinator" in resume["achievements"][0]
    assert "08/2024 - Present" in resume["achievements"][0]
    assert all(a.strip() != "Coordinator" for a in resume["achievements"])
    assert "cloud workshops" in resume["achievements"][1]


def test_ats_score_endpoint_and_delta() -> None:
    """Verify transparent 0-100 ATS scoring, JD keyword matching, and score increase after adding missing skills."""
    resume = {
        "targetRole": "Full-Stack Software Engineer",
        "personalInfo": {
            "firstName": "Sriram",
            "lastName": "Reddy",
            "email": "sriram@example.com",
            "phone": "+91 9876543210",
            "linkedin": "https://linkedin.com/in/sriram",
            "github": "https://github.com/sriram",
        },
        "objective": "B.Tech student seeking a Full-Stack Software Engineer role building scalable web products.",
        "education": [{"id": "e1", "degree": "B.Tech", "branch": "CSE", "college": "NIT Warangal", "graduationYear": "2026", "scoreType": "CGPA", "score": "8.8/10"}],
        "skills": {"languages": ["Python", "TypeScript"], "frameworks": ["React", "FastAPI"], "tools": ["Git"], "softSkills": []},
        "experience": [
            {
                "id": "x1",
                "role": "SWE Intern",
                "company": "Acme",
                "duration": "2025",
                "bullets": ["Built REST APIs using FastAPI reducing latency by 35% for 500+ users."],
            }
        ],
        "projects": [
            {
                "id": "p1",
                "title": "Portal App",
                "techStack": ["React", "TypeScript", "FastAPI"],
                "link": "https://portal.example.com",
                "githubLink": "https://github.com/sriram/portal",
                "bullets": ["Developed responsive dashboards used by 300+ students."],
            }
        ],
    }
    jd = "Looking for a Full-Stack Software Engineer experienced in Python, TypeScript, React, FastAPI, Docker, PostgreSQL, AWS, and CI/CD."

    res1 = client.post("/api/ats-score", json={"resume": resume, "targetRole": "Full-Stack Software Engineer", "jobDescription": jd})
    assert res1.status_code == 200
    body1 = res1.json()
    assert 0 <= body1["totalScore"] <= 100
    assert body1["hasJobDescription"] is True
    assert sum(c["max"] for c in body1["breakdown"]) == 100
    assert "Python" in body1["matchedKeywords"]
    assert "Docker" in body1["missingKeywords"]
    assert "PostgreSQL" in body1["missingKeywords"]

    # Add missing JD skills honestly and verify score climbs
    resume["skills"]["tools"].extend(["Docker", "PostgreSQL", "AWS", "CI/CD"])
    res2 = client.post("/api/ats-score", json={"resume": resume, "targetRole": "Full-Stack Software Engineer", "jobDescription": jd})
    assert res2.status_code == 200
    body2 = res2.json()
    assert body2["totalScore"] > body1["totalScore"]
    assert "Docker" in body2["matchedKeywords"]


def test_jd_tailoring_reorders_projects_and_builds_highlights() -> None:
    """Most JD-relevant project must be reordered to index 0 with recruiter highlights & tailored summary."""
    resume = {
        "personalInfo": {"firstName": "Sriram", "lastName": "Reddy"},
        "education": [{"id": "e1", "degree": "B.Tech", "branch": "CSE", "college": "NIT", "graduationYear": "2026"}],
        "skills": {"languages": ["Python", "SQL"], "frameworks": ["Pandas"], "tools": ["Git"], "softSkills": []},
        "projects": [
            {
                "id": "proj-css",
                "title": "Static Landing Page",
                "techStack": ["HTML", "CSS"],
                "bullets": ["Designed a portfolio template."],
            },
            {
                "id": "proj-ml",
                "title": "Churn Predictor",
                "techStack": ["Python", "Pandas", "Scikit-learn", "SQL", "FastAPI"],
                "githubLink": "https://github.com/sriram/churn",
                "bullets": [
                    "Documented model assumptions.",
                    "Trained Machine Learning classifier with Python and Pandas reaching 92% accuracy.",
                ],
            },
        ],
    }
    jd = "Data Science & Machine Learning Intern skilled in Python, SQL, Pandas, Scikit-learn, FastAPI, and Docker."

    res = client.post(
        "/api/tailor-resume",
        json={
            "resume": resume,
            "targetRole": "ML Intern",
            "targetCompany": "DataCorp",
            "jobDescription": jd,
            "newSkills": ["Docker"],
        },
    )
    assert res.status_code == 200
    body = res.json()
    reordered = body["resume"]["projects"]
    assert reordered[0]["id"] == "proj-ml"
    assert "92% accuracy" in reordered[0]["bullets"][0]
    assert "ML Intern" in body["suggestedObjective"]
    assert "DataCorp" in body["suggestedObjective"]
    assert "Churn Predictor" in body["suggestedObjective"]
    assert len(body["recruiterHighlights"]) >= 2
    assert "Docker" in body["resume"]["skills"]["tools"]


def test_all_10_templates_docx_and_clickable_hyperlinks() -> None:
    """Verify all 10 templates generate valid OOXML DOCX files with real clickable w:hyperlink XML."""
    import zipfile

    templates = [
        "classic-minimal",
        "modern-clean",
        "technical-compact",
        "executive-slate",
        "fresh-graduate",
        "research-academic",
        "startup-product",
        "minimalist-grid-header",
        "crisp-monochrome",
        "data-analytics",
    ]
    sample = {
        "title": "Hyperlink_Test_Resume",
        "targetRole": "Software Engineer Intern",
        "personalInfo": {
            "firstName": "Sriram",
            "lastName": "Reddy",
            "email": "sriram@example.com",
            "phone": "+91 9876543210",
            "location": "Hyderabad, India",
            "linkedin": "https://linkedin.com/in/sriram-test",
            "github": "https://github.com/sriram-test",
            "portfolio": "https://sriram.dev",
        },
        "objective": "Motivated student building reliable software.",
        "education": [{"id": "e1", "degree": "B.Tech", "branch": "CSE", "college": "NIT", "graduationYear": "2026", "scoreType": "CGPA", "score": "8.9/10"}],
        "skills": {"languages": ["Python", "TypeScript"], "frameworks": ["React", "FastAPI"], "tools": ["Docker", "Git"], "softSkills": ["Communication"]},
        "experience": [{"id": "x1", "role": "SWE Intern", "company": "Acme", "duration": "2025", "bullets": ["Built APIs reducing latency by 30%."]}],
        "projects": [
            {
                "id": "p1",
                "title": "TailorCV",
                "techStack": ["React", "FastAPI"],
                "link": "https://tailorcv.app",
                "githubLink": "https://github.com/sriram-test/tailorcv",
                "duration": "2026",
                "bullets": ["Built an ATS-friendly resume platform."],
            }
        ],
        "certifications": [
            {"id": "c1", "name": "AWS Cloud Practitioner", "issuer": "AWS", "date": "2025", "link": "https://aws.amazon.com/verify/123"}
        ],
        "achievements": ["Winner at Hackathon 2025."],
    }

    expected_urls = [
        "https://linkedin.com/in/sriram-test",
        "https://github.com/sriram-test",
        "https://sriram.dev",
        "https://tailorcv.app",
        "https://github.com/sriram-test/tailorcv",
        "https://aws.amazon.com/verify/123",
    ]

    for tpl in templates:
        payload = {**sample, "template": tpl}
        gen = client.post("/api/generate-docx", json=payload)
        assert gen.status_code == 200, f"Template {tpl} failed"
        reopened = Document(io.BytesIO(gen.content))
        assert any("Sriram Reddy" in p.text for p in reopened.paragraphs)

        with zipfile.ZipFile(io.BytesIO(gen.content)) as zf:
            doc_xml = zf.read("word/document.xml").decode("utf-8")
            rels_xml = zf.read("word/_rels/document.xml.rels").decode("utf-8")
            assert "<w:hyperlink" in doc_xml, f"Missing w:hyperlink in {tpl}"
            for url in expected_urls:
                assert url in rels_xml, f"Missing hyperlink target {url} in {tpl}"


def test_cors_headers_for_production_and_local_origins() -> None:
    """Verify exact Access-Control-Allow-Origin is returned for Netlify prod and localhost dev."""
    for origin in ("https://getrolefit.netlify.app", "http://localhost:5173"):
        preflight = client.options(
            "/api/parse-resume",
            headers={
                "Origin": origin,
                "Access-Control-Request-Method": "POST",
                "Access-Control-Request-Headers": "content-type",
            },
        )
        assert preflight.status_code == 200
        assert preflight.headers.get("access-control-allow-origin") == origin
        assert preflight.headers.get("access-control-allow-credentials") == "true"

        health = client.get("/api/health", headers={"Origin": origin})
        assert health.status_code == 200
        assert health.headers.get("access-control-allow-origin") == origin
        assert health.headers.get("access-control-allow-credentials") == "true"





