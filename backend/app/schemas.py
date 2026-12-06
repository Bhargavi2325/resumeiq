from datetime import datetime
from typing import Literal

from pydantic import BaseModel, EmailStr, Field


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserCreate(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    full_name: str = ""


class UserOut(BaseModel):
    id: int
    email: str
    full_name: str

    model_config = {"from_attributes": True}


class Login(BaseModel):
    email: EmailStr
    password: str


class AnalysisCreate(BaseModel):
    resume_text: str = Field(min_length=20)
    job_description: str = Field(min_length=20)
    title: str = "Resume Analysis"


class AnalysisSummary(BaseModel):
    id: int
    title: str
    compatibility_score: float
    original_filename: str
    created_at: datetime


class EvidenceItem(BaseModel):
    requirement: str
    status: Literal["green", "yellow", "red"]
    evidence: str
    explanation: str
    improvement: str


class Dimension(BaseModel):
    name: str
    score: int
    weight: int
    explanation: str
    evidence: list[str] = []
    missing: list[str] = []
    recommendations: list[str] = []


class Rewrite(BaseModel):
    section: str
    before: str
    after: str
    reason: str
    status: Literal["pending", "accepted", "rejected", "edited"] = "pending"


class SkillGap(BaseModel):
    skill: str
    priority: Literal["essential", "important", "optional"]
    status: Literal["green", "yellow", "red"]
    why_needed: str
    difficulty: str
    projects: list[str] = []
    resources: list[str] = []


class ProjectAnalysis(BaseModel):
    name: str
    relevance: int
    demonstrates: list[str] = []
    missing: list[str] = []
    improvement: str


class RecruiterSimulation(BaseModel):
    first_impression: str
    strongest_selling_points: list[str]
    biggest_concerns: list[str]
    potential_rejection_reasons: list[str]
    recruiter_questions: list[str]
    interview_questions: list[str]
    clarification_areas: list[str]
    recommendation: str
    disclaimer: str


class Report(BaseModel):
    analysis_id: int | None = None
    overall_score: int
    readiness: Literal["Ready to apply", "Competitive with improvements", "Upskilling recommended", "Weak match"]
    executive_summary: str
    dimensions: list[Dimension]
    requirements: list[EvidenceItem]
    rewrite_suggestions: list[Rewrite]
    skill_gaps: list[SkillGap]
    projects: list[ProjectAnalysis]
    recruiter: RecruiterSimulation
    application_strategy: list[str]
    missing_requirements: list[str]
