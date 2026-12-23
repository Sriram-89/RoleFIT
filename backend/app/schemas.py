"""Pydantic schemas shared between parser, ATS scorer, AI tailor, and DOCX generator."""

from __future__ import annotations

from typing import List, Literal, Optional
from pydantic import BaseModel, Field


TemplateId = Literal[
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
ScoreType = Literal["CGPA", "Percentage"]
SkillCategory = Literal["languages", "frameworks", "tools", "softSkills"]


class PersonalInfo(BaseModel):
    firstName: str = ""
    lastName: str = ""
    email: str = ""
    phone: str = ""
    location: str = ""
    linkedin: str = ""
    github: str = ""
    portfolio: str = ""


class EducationItem(BaseModel):
    id: str = ""
    degree: str = ""
    branch: str = ""
    college: str = ""
    location: str = ""
    graduationYear: str = ""
    scoreType: ScoreType = "CGPA"
    score: str = ""


class SkillsGroup(BaseModel):
    languages: List[str] = Field(default_factory=list)
    frameworks: List[str] = Field(default_factory=list)
    tools: List[str] = Field(default_factory=list)
    softSkills: List[str] = Field(default_factory=list)


class ExperienceItem(BaseModel):
    id: str = ""
    role: str = ""
    company: str = ""
    location: str = ""
    duration: str = ""
    bullets: List[str] = Field(default_factory=list)


class ProjectItem(BaseModel):
    id: str = ""
    title: str = ""
    techStack: List[str] = Field(default_factory=list)
    link: str = ""
    githubLink: str = ""
    duration: str = ""
    bullets: List[str] = Field(default_factory=list)


class CertificationItem(BaseModel):
    id: str = ""
    name: str = ""
    issuer: str = ""
    date: str = ""
    link: str = ""


class ResumeData(BaseModel):
    id: str = ""
    title: str = "Untitled Resume"
    targetRole: str = ""
    targetCompany: str = ""
    template: TemplateId = "classic-minimal"
    source: Literal["scratch", "uploaded"] = "scratch"
    updatedAt: str = ""
    personalInfo: PersonalInfo = Field(default_factory=PersonalInfo)
    objective: str = ""
    education: List[EducationItem] = Field(default_factory=list)
    skills: SkillsGroup = Field(default_factory=SkillsGroup)
    experience: List[ExperienceItem] = Field(default_factory=list)
    projects: List[ProjectItem] = Field(default_factory=list)
    certifications: List[CertificationItem] = Field(default_factory=list)
    achievements: List[str] = Field(default_factory=list)


class ParseResponse(BaseModel):
    filename: str
    fileType: Literal["pdf", "docx"]
    parserUsed: str
    rawText: str
    warnings: List[str] = Field(default_factory=list)
    resume: ResumeData


class SuggestedSkillItem(BaseModel):
    name: str
    category: SkillCategory


class AtsCategoryScore(BaseModel):
    key: str
    label: str
    earned: int
    max: int
    detail: str


class AtsScoreRequest(BaseModel):
    resume: ResumeData
    targetRole: str = ""
    jobDescription: str = ""


class AtsScoreResponse(BaseModel):
    totalScore: int
    grade: str
    hasJobDescription: bool
    breakdown: List[AtsCategoryScore] = Field(default_factory=list)
    matchedKeywords: List[str] = Field(default_factory=list)
    missingKeywords: List[str] = Field(default_factory=list)
    missingSkills: List[SuggestedSkillItem] = Field(default_factory=list)
    actionableFixes: List[str] = Field(default_factory=list)
    wordCount: int = 0


class RecruiterHighlight(BaseModel):
    title: str
    reason: str
    kind: Literal["project", "experience", "skills", "education", "certification"]


class TailorRequest(BaseModel):
    resume: ResumeData
    targetRole: str = ""
    targetCompany: str = ""
    jobDescription: str = ""
    newSkills: List[str] = Field(default_factory=list)
    newCertifications: List[str] = Field(default_factory=list)
    focus: Literal["full", "objective", "skills", "bullets"] = "full"


class TailorResponse(BaseModel):
    mode: Literal["ai", "rule-based"]
    provider: str
    suggestedObjective: str
    suggestedSkills: SkillsGroup
    improvedBulletsNote: str
    addedKeywords: List[str] = Field(default_factory=list)
    matchedKeywords: List[str] = Field(default_factory=list)
    missingSkills: List[SuggestedSkillItem] = Field(default_factory=list)
    reorderedProjectIds: List[str] = Field(default_factory=list)
    reorderedExperienceIds: List[str] = Field(default_factory=list)
    recruiterHighlights: List[RecruiterHighlight] = Field(default_factory=list)
    tips: List[str] = Field(default_factory=list)
    resume: ResumeData
