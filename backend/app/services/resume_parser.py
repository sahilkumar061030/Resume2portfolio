"""High-level resume parsing pipeline orchestrating cleaning, sectioning, and extraction."""

from typing import List

from app.schemas.profile import PersonalInfo, ResumeProfile
from app.services.extraction_service import (
    extract_about,
    extract_achievements,
    extract_certifications,
    extract_education,
    extract_email,
    extract_experience,
    extract_headline,
    extract_location,
    extract_name,
    extract_phone,
    extract_projects,
    extract_skills,
    extract_social_links,
)
from app.services.section_detector import detect_sections
from app.utils.text_cleaner import clean_resume_text


def parse_resume_pages(pages: List[str]) -> ResumeProfile:
    """Transform extracted PDF page texts into a validated ResumeProfile."""
    cleaned_text = clean_resume_text(pages)
    sections = detect_sections(cleaned_text)

    header_text = sections.get("header", "")
    contact_text = sections.get("contact", "")

    name = extract_name(header_text)
    headline = extract_headline(header_text, name=name)
    email = extract_email(cleaned_text)
    phone = extract_phone(cleaned_text)
    location = extract_location(header_text, contact_text)
    about = extract_about(sections)

    personal_info = PersonalInfo(
        name=name,
        headline=headline,
        email=email,
        phone=phone,
        location=location,
        about=about,
    )

    return ResumeProfile(
        personal_info=personal_info,
        social_links=extract_social_links(cleaned_text, header_text=header_text, contact_text=contact_text),
        education=extract_education(sections.get("education", "")),
        experience=extract_experience(sections.get("experience", "")),
        skills=extract_skills(sections, cleaned_text),
        projects=extract_projects(sections.get("projects", "")),
        certifications=extract_certifications(sections.get("certifications", "")),
        achievements=extract_achievements(sections.get("achievements", "")),
    )
