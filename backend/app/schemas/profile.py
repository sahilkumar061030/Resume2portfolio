"""Pydantic v2 models for structured resume profiles and API responses."""

from typing import List, Optional
from pydantic import BaseModel, Field


class PersonalInfo(BaseModel):
    """Candidate's personal and contact summary."""

    name: Optional[str] = None
    headline: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    location: Optional[str] = None
    about: Optional[str] = None


class SocialLink(BaseModel):
    """Normalized external profile or portfolio link."""

    platform: str
    url: str
    label: Optional[str] = None


class Education(BaseModel):
    """Academic qualification entry."""

    institution: str
    degree: Optional[str] = None
    field_of_study: Optional[str] = None
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    grade: Optional[str] = None
    description: Optional[str] = None


class Experience(BaseModel):
    """Work or internship experience entry."""

    company: str
    role: Optional[str] = None
    location: Optional[str] = None
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    highlights: List[str] = Field(default_factory=list)


class Skill(BaseModel):
    """Categorized technical or professional skill."""

    name: str
    category: str = "General"


class Project(BaseModel):
    """Personal, academic, or professional project entry."""

    title: str
    description: Optional[str] = None
    technologies: List[str] = Field(default_factory=list)
    github_url: Optional[str] = None
    live_url: Optional[str] = None
    links: List[SocialLink] = Field(default_factory=list)
    highlights: List[str] = Field(default_factory=list)


class Certification(BaseModel):
    """Certification, license, or completed course."""

    name: str
    issuer: Optional[str] = None
    date: Optional[str] = None
    credential_url: Optional[str] = None


class Achievement(BaseModel):
    """Award, honor, or notable accomplishment."""

    title: str
    description: Optional[str] = None
    date: Optional[str] = None


class ResumeProfile(BaseModel):
    """Complete structured portfolio profile extracted from a resume."""

    personal_info: PersonalInfo = Field(default_factory=PersonalInfo)
    social_links: List[SocialLink] = Field(default_factory=list)
    education: List[Education] = Field(default_factory=list)
    experience: List[Experience] = Field(default_factory=list)
    skills: List[Skill] = Field(default_factory=list)
    projects: List[Project] = Field(default_factory=list)
    certifications: List[Certification] = Field(default_factory=list)
    achievements: List[Achievement] = Field(default_factory=list)


class GeneratePortfolioResponse(BaseModel):
    """Successful response payload for POST /api/resume/generate."""

    success: bool = True
    message: str = "Portfolio generated successfully"
    profile: ResumeProfile


class ErrorResponse(BaseModel):
    """Consistent error response payload."""

    success: bool = False
    error_code: str
    message: str


class HealthResponse(BaseModel):
    """Health check response payload."""

    status: str = "ok"
    app_name: str
    version: str
