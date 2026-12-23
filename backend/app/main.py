"""FastAPI entrypoint for TailorCV backend."""

from __future__ import annotations

import os
import re

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response

from app.config import get_settings
from app.schemas import (
    AtsScoreRequest,
    AtsScoreResponse,
    ParseResponse,
    ResumeData,
    TailorRequest,
    TailorResponse,
)
from app.services.ai_tailor import tailor_resume
from app.services.ats_scorer import score_resume_ats
from app.services.docx_generator import generate_resume_docx
from app.services.parser import (
    extract_text_from_docx,
    extract_text_from_pdf,
    parse_resume_text,
)

settings = get_settings()

app = FastAPI(
    title="TailorCV API",
    description="Backend API for PDF/DOCX resume parsing, ATS scoring, JD-driven tailoring, and real DOCX generation.",
    version="2.0.0",
)

allowed_origins = list(settings.allowed_origins)
for _extra in os.getenv("ALLOWED_ORIGINS", "").split(","):
    _cleaned = _extra.strip().rstrip("/")
    if _cleaned and _cleaned != "*" and _cleaned not in allowed_origins:
        allowed_origins.append(_cleaned)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["Content-Disposition"],
)


def _safe_filename(raw: str) -> str:
    cleaned = re.sub(r"[^A-Za-z0-9_\-]+", "_", raw.strip()).strip("_")
    return cleaned or "TailorCV_Resume"


@app.get("/health")
@app.get("/api/health")
async def health_check() -> dict:
    return {
        "status": "ok",
        "service": "tailorcv-backend",
        "aiConfigured": settings.ai_configured,
        "aiProvider": settings.ai_provider if settings.ai_configured else "rule-based-fallback",
    }


@app.post("/api/parse-resume", response_model=ParseResponse)
async def parse_resume_endpoint(file: UploadFile = File(...)) -> ParseResponse:
    filename = file.filename or "resume"
    lower = filename.lower()

    if not (lower.endswith(".pdf") or lower.endswith(".docx")):
        raise HTTPException(
            status_code=400,
            detail="Unsupported file type. Please upload a .pdf or .docx file.",
        )

    data = await file.read()
    max_bytes = settings.max_upload_mb * 1024 * 1024
    if len(data) == 0:
        raise HTTPException(status_code=400, detail="The uploaded file is empty.")
    if len(data) > max_bytes:
        raise HTTPException(
            status_code=413,
            detail=f"File exceeds maximum size of {settings.max_upload_mb} MB.",
        )

    try:
        if lower.endswith(".pdf"):
            raw_text, parser_used, warnings = extract_text_from_pdf(data)
            file_type = "pdf"
        else:
            raw_text, parser_used, warnings = extract_text_from_docx(data)
            file_type = "docx"
    except Exception as exc:
        raise HTTPException(
            status_code=422,
            detail=f"Could not read the uploaded file. Please ensure it is a valid, unprotected PDF or DOCX. ({exc})",
        ) from exc

    parsed = parse_resume_text(raw_text, filename)
    return ParseResponse(
        filename=filename,
        fileType=file_type,
        parserUsed=parser_used,
        rawText=raw_text,
        warnings=warnings,
        resume=parsed,
    )


@app.post("/api/generate-docx")
async def generate_docx_endpoint(resume: ResumeData) -> Response:
    try:
        docx_bytes = generate_resume_docx(resume)
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to generate DOCX file: {exc}",
        ) from exc

    safe_name = _safe_filename(
        resume.title
        or f"{resume.personalInfo.firstName}_{resume.personalInfo.lastName}_Resume"
    )
    return Response(
        content=docx_bytes,
        media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        headers={
            "Content-Disposition": f'attachment; filename="{safe_name}.docx"',
        },
    )


@app.post("/api/ats-score", response_model=AtsScoreResponse)
async def ats_score_endpoint(request: AtsScoreRequest) -> AtsScoreResponse:
    return score_resume_ats(
        resume=request.resume,
        target_role=request.targetRole,
        job_description=request.jobDescription,
    )


@app.post("/api/tailor-resume", response_model=TailorResponse)
async def tailor_resume_endpoint(request: TailorRequest) -> TailorResponse:
    return await tailor_resume(request)
