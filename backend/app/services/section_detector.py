"""Rule-based resume section heading detector."""

import re
from typing import Dict, List


SECTION_ALIASES: Dict[str, List[str]] = {
    "about": [
        "about",
        "about me",
        "summary",
        "professional summary",
        "executive summary",
        "career summary",
        "profile",
        "objective",
        "career objective",
        "overview",
    ],
    "education": [
        "education",
        "academic background",
        "academic qualifications",
        "qualifications",
        "educational background",
        "academics",
        "studies",
    ],
    "coursework": [
        "relevant coursework",
        "coursework",
        "key coursework",
    ],
    "experience": [
        "experience",
        "work experience",
        "professional experience",
        "employment history",
        "work history",
        "career history",
        "internships",
        "internship experience",
    ],
    "skills": [
        "skills",
        "technical skills",
        "core competencies",
        "competencies",
        "technologies",
        "tech stack",
        "tools & technologies",
        "skills & tools",
        "key skills",
        "areas of expertise",
    ],
    "projects": [
        "projects",
        "personal projects",
        "academic projects",
        "key projects",
        "selected projects",
        "notable projects",
        "software projects",
    ],
    "certifications": [
        "certifications",
        "certificates",
        "courses",
        "licenses",
        "licenses & certifications",
        "certifications & courses",
        "training",
    ],
    "achievements": [
        "achievements",
        "achievements & certifications",
        "certifications & achievements",
        "awards",
        "accomplishments",
        "honors",
        "honors & awards",
        "awards & achievements",
        "recognition",
    ],
    "leadership": [
        "leadership & extracurricular",
        "leadership and extracurricular",
        "leadership",
        "extracurricular",
        "extracurricular activities",
        "positions of responsibility",
    ],
    "contact": [
        "contact",
        "contact information",
        "personal information",
        "personal details",
    ],
}

_HEADING_LOOKUP: Dict[str, str] = {}
for canonical, aliases in SECTION_ALIASES.items():
    for alias in aliases:
        _HEADING_LOOKUP[alias.lower()] = canonical


def _normalize_heading_candidate(line: str) -> str:
    """Strip punctuation, numbering, and decorators from a candidate heading line."""
    cleaned = re.sub(r"^[\d.\-–—•*:\s]+", "", line.strip())
    cleaned = re.sub(r"[:\-–—|\s]+$", "", cleaned)
    cleaned = re.sub(r"\s+", " ", cleaned)
    return cleaned.lower()


def match_section_heading(line: str, current_section: str = "header") -> str | None:
    """Return canonical section name if line is a recognized heading, else None."""
    stripped = line.strip()
    if not stripped or len(stripped) > 60:
        return None
    # Headings typically don't end with sentence punctuation or contain URLs/emails
    if "@" in stripped or "http" in stripped.lower() or stripped.endswith("."):
        return None

    candidate = _normalize_heading_candidate(stripped)
    if candidate in _HEADING_LOOKUP:
        return _HEADING_LOOKUP[candidate]

    # Also support "Heading: inline content" if the prefix before ':' is a known heading,
    # unless we are inside projects/experience and it's an inline "Tech Stack: ..." label.
    if ":" in stripped:
        prefix = _normalize_heading_candidate(stripped.split(":", 1)[0])
        if prefix in _HEADING_LOOKUP:
            if current_section in ("projects", "experience") and _HEADING_LOOKUP[prefix] == "skills":
                return None
            return _HEADING_LOOKUP[prefix]

    return None


def detect_sections(cleaned_text: str) -> Dict[str, str]:
    """Split cleaned resume text into a mapping of canonical section -> section body."""
    sections: Dict[str, List[str]] = {"header": []}
    current_section = "header"

    for line in cleaned_text.splitlines():
        matched = match_section_heading(line, current_section=current_section)
        if matched:
            current_section = matched
            sections.setdefault(current_section, [])
            # Capture inline content after ':' if present (e.g., "Skills: Python, React")
            if ":" in line:
                prefix, rest = line.split(":", 1)
                if _normalize_heading_candidate(prefix) in _HEADING_LOOKUP and rest.strip():
                    sections[current_section].append(rest.strip())
            continue

        sections.setdefault(current_section, []).append(line)

    return {
        name: "\n".join(lines).strip()
        for name, lines in sections.items()
        if "\n".join(lines).strip()
    }
