"""Rule-based information extraction functions for parsed resume sections."""

import re
from typing import Dict, List, Optional, Tuple

from app.schemas.profile import (
    Achievement,
    Certification,
    Education,
    Experience,
    Project,
    Skill,
    SocialLink,
)
from app.utils.regex_patterns import (
    DATE_RANGE_RE,
    DEGREE_KEYWORDS_RE,
    EMAIL_RE,
    GITHUB_RE,
    GPA_RE,
    HEADLINE_ROLE_KEYWORDS,
    LINKEDIN_RE,
    LOCATION_RE,
    PHONE_RE,
    SINGLE_YEAR_RE,
    SKILLS_CATALOG,
    URL_RE,
)

# Precompile skill boundary regexes for fast, accurate matching
_SKILL_PATTERNS: List[Tuple[str, str, re.Pattern[str]]] = []
for _category, _names in SKILLS_CATALOG.items():
    for _skill_name in _names:
        escaped = re.escape(_skill_name)
        pattern = re.compile(rf"(?<![A-Za-z0-9_]){escaped}(?![A-Za-z0-9_])", re.IGNORECASE)
        _SKILL_PATTERNS.append((_skill_name, _category, pattern))


def _split_date_range(text: str) -> Tuple[Optional[str], Optional[str]]:
    """Extract (start_date, end_date) from a string containing a date range."""
    match = DATE_RANGE_RE.search(text)
    if not match:
        year_match = SINGLE_YEAR_RE.search(text)
        if year_match:
            return None, year_match.group(0)
        return None, None

    raw = match.group(0)
    parts = re.split(r"\s*(?:-|–|—|\bto\b)\s*", raw, maxsplit=1, flags=re.IGNORECASE)
    start = parts[0].strip() if parts else None
    end = parts[1].strip() if len(parts) > 1 else None
    return start or None, end or None


def _normalize_url(url: str) -> str:
    """Ensure URL has an https:// scheme and no trailing punctuation."""
    cleaned = url.strip().rstrip(".,;)")
    if not re.match(r"^https?://", cleaned, re.IGNORECASE):
        cleaned = "https://" + cleaned
    return cleaned


def extract_name(header_text: str) -> Optional[str]:
    """Extract candidate full name from the top header block."""
    if not header_text:
        return None

    for line in header_text.splitlines():
        candidate = line.strip()
        if not candidate:
            continue
        if EMAIL_RE.search(candidate) or URL_RE.search(candidate):
            continue
        if any(ch.isdigit() for ch in candidate):
            continue
        # Strip pipe-separated contact fragments if name is first
        if "|" in candidate:
            candidate = candidate.split("|", 1)[0].strip()
        words = candidate.split()
        if 1 <= len(words) <= 5 and all(re.match(r"^[A-Za-z.\-']+$", w) for w in words):
            # Avoid matching generic role headlines as a name
            lowered = candidate.lower()
            if any(kw in lowered for kw in HEADLINE_ROLE_KEYWORDS) and len(words) > 2:
                continue
            return candidate
    return None


def extract_headline(header_text: str, name: Optional[str] = None) -> Optional[str]:
    """Extract professional headline or target role from header lines."""
    if not header_text:
        return None

    lines = [ln.strip() for ln in header_text.splitlines() if ln.strip()]
    for line in lines:
        if name and line == name:
            continue
        if EMAIL_RE.search(line) or URL_RE.search(line):
            continue
        if PHONE_RE.search(line) and sum(c.isdigit() for c in line) >= 7:
            continue
        if len(line) > 120:
            continue
        lowered = line.lower()
        if any(kw in lowered for kw in HEADLINE_ROLE_KEYWORDS):
            return line
    return None


def extract_email(full_text: str) -> Optional[str]:
    """Extract primary email address from resume text."""
    match = EMAIL_RE.search(full_text)
    return match.group(0) if match else None


def extract_phone(full_text: str) -> Optional[str]:
    """Extract primary phone number while ignoring date ranges."""
    cleaned = DATE_RANGE_RE.sub(" ", full_text)
    for match in PHONE_RE.finditer(cleaned):
        raw = match.group(0).strip()
        digits = [c for c in raw if c.isdigit()]
        if 7 <= len(digits) <= 15:
            return raw
    return None


def extract_location(header_text: str, contact_text: str = "") -> Optional[str]:
    """Extract candidate city/state/country from header or contact section."""
    search_space = f"{header_text}\n{contact_text}".strip()
    for line in search_space.splitlines():
        # Remove emails and URLs before matching location
        sanitized = EMAIL_RE.sub(" ", line)
        sanitized = URL_RE.sub(" ", sanitized)
        match = LOCATION_RE.search(sanitized)
        if match:
            loc = match.group(1).strip()
            if not any(kw in loc.lower() for kw in ("university", "institute", "college", "inc", "ltd")):
                return loc
    return None


def extract_about(sections: Dict[str, str]) -> Optional[str]:
    """Extract summary/about text if present."""
    about_text = sections.get("about", "").strip()
    if not about_text:
        return None
    # Collapse single line breaks inside a paragraph
    paragraphs = [re.sub(r"\s+", " ", p.strip()) for p in about_text.split("\n\n") if p.strip()]
    return "\n\n".join(paragraphs) if paragraphs else None


def extract_social_links(full_text: str, header_text: str = "", contact_text: str = "") -> List[SocialLink]:
    """Extract profile-level GitHub, LinkedIn, and personal website links without project repo duplicates."""
    links: List[SocialLink] = []
    seen_urls: set[str] = set()

    for match in GITHUB_RE.finditer(full_text):
        url = _normalize_url(match.group(0))
        key = url.lower().rstrip("/")
        # Only include GitHub profile URLs (github.com/username), not project repos (github.com/user/repo)
        path_parts = [p for p in key.split("github.com/", 1)[-1].split("/") if p]
        if len(path_parts) != 1:
            continue
        if key not in seen_urls:
            seen_urls.add(key)
            links.append(SocialLink(platform="GitHub", url=url, label="GitHub"))

    for match in LINKEDIN_RE.finditer(full_text):
        url = _normalize_url(match.group(0))
        key = url.lower().rstrip("/")
        if key not in seen_urls:
            seen_urls.add(key)
            links.append(SocialLink(platform="LinkedIn", url=url, label="LinkedIn"))

    # Only check header/contact sections for personal website links so project demo URLs are not repeated
    profile_scope = f"{header_text}\n{contact_text}".strip()
    for match in URL_RE.finditer(profile_scope):
        url = _normalize_url(match.group(0))
        key = url.lower().rstrip("/")
        if key in seen_urls or "github.com" in key or "linkedin.com" in key:
            continue
        seen_urls.add(key)
        links.append(SocialLink(platform="Website", url=url, label="Website"))

    return links


_SKILL_ALIASES: Dict[str, Tuple[str, str]] = {
    "react": ("React", "Frontend"),
    "react.js": ("React", "Frontend"),
    "reactjs": ("React", "Frontend"),
    "next.js": ("Next.js", "Frontend"),
    "next.js 14": ("Next.js", "Frontend"),
    "nextjs": ("Next.js", "Frontend"),
    "vue": ("Vue.js", "Frontend"),
    "vue.js": ("Vue.js", "Frontend"),
    "tailwind": ("Tailwind CSS", "Frontend"),
    "tailwind css": ("Tailwind CSS", "Frontend"),
    "javascript": ("JavaScript", "Programming Languages"),
    "javascript (es6+)": ("JavaScript", "Programming Languages"),
    "typescript": ("TypeScript", "Programming Languages"),
    "python": ("Python", "Programming Languages"),
    "c++": ("C++", "Programming Languages"),
    "c": ("C", "Programming Languages"),
    "java": ("Java", "Programming Languages"),
    "sql": ("SQL", "Programming Languages"),
    "html": ("HTML5", "Frontend"),
    "html5": ("HTML5", "Frontend"),
    "css": ("CSS3", "Frontend"),
    "css3": ("CSS3", "Frontend"),
    "node": ("Node.js", "Backend"),
    "node.js": ("Node.js", "Backend"),
    "express": ("Express.js", "Backend"),
    "express.js": ("Express.js", "Backend"),
    "fastapi": ("FastAPI", "Backend"),
    "rest": ("REST APIs", "Backend"),
    "rest api": ("REST APIs", "Backend"),
    "rest apis": ("REST APIs", "Backend"),
    "postgres": ("PostgreSQL", "Databases"),
    "postgresql": ("PostgreSQL", "Databases"),
    "mongodb": ("MongoDB", "Databases"),
    "mysql": ("MySQL", "Databases"),
    "redis": ("Redis", "Databases"),
    "git": ("Git", "Tools & Platforms"),
    "github": ("GitHub", "Tools & Platforms"),
    "docker": ("Docker", "Tools & Platforms"),
    "vercel": ("Vercel", "Tools & Platforms"),
    "render": ("Render", "Tools & Platforms"),
    "vs code": ("VS Code", "Tools & Platforms"),
    "jupyter notebook": ("Jupyter Notebook", "Tools & Platforms"),
    "langchain": ("LangChain", "AI / ML"),
    "llm": ("LLM", "AI / ML"),
    "rag": ("RAG", "AI / ML"),
    "nlp": ("NLP", "AI / ML"),
    "faiss": ("FAISS", "AI / ML"),
    "huggingface embeddings": ("HuggingFace", "AI / ML"),
    "pydantic": ("Backend", "Backend") if False else ("Pydantic", "Backend"),
    "socket.io": ("Socket.IO", "Backend"),
    "bullmq": ("BullMQ", "Backend"),
    "jwt": ("JWT", "Backend"),
}

_CATEGORY_NORMALIZE: Dict[str, str] = {
    "Languages": "Programming Languages",
    "Web Development": "Frontend",
    "Backend & APIs": "Backend",
    "Data & AI": "AI / ML",
    "Cloud & DevOps": "Tools & Platforms",
    "Tools & Testing": "Tools & Platforms",
    "Developer Tools": "Tools & Platforms",
    "Technical": "Tools & Platforms",
}


def _canonicalize_skill(raw_name: str, fallback_category: str) -> Tuple[str, str]:
    """Map a skill token to its canonical display name and logical category."""
    cleaned = raw_name.strip()
    lowered = cleaned.lower()
    if lowered in _SKILL_ALIASES:
        return _SKILL_ALIASES[lowered]

    for cat_name, cat_cat, pat in _SKILL_PATTERNS:
        if pat.fullmatch(cleaned):
            alias_key = cat_name.lower()
            if alias_key in _SKILL_ALIASES:
                return _SKILL_ALIASES[alias_key]
            return cat_name, _CATEGORY_NORMALIZE.get(cat_cat, cat_cat)

    return cleaned, _CATEGORY_NORMALIZE.get(fallback_category, fallback_category)


def extract_skills(sections: Dict[str, str], full_text: str) -> List[Skill]:
    """Extract deduplicated, logically categorized skills from the resume."""
    found: Dict[str, Skill] = {}

    skills_text = sections.get("skills", "")
    # 1. Parse explicit tokens from the Skills section
    if skills_text:
        for line in skills_text.splitlines():
            clean_ln = line.lstrip("- ").strip()
            if not clean_ln:
                continue
            category_override = None
            if ":" in clean_ln and "http" not in clean_ln.lower():
                prefix, rest = clean_ln.split(":", 1)
                if len(prefix.strip()) <= 30 and "|" not in prefix:
                    category_override = _CATEGORY_NORMALIZE.get(prefix.strip(), prefix.strip())
                    clean_ln = rest.strip()
            tokens = re.split(r"[,|•/]+", clean_ln)
            for token in tokens:
                tok = token.strip()
                if not tok or len(tok) > 35 or len(tok.split()) > 4:
                    continue
                canonical_name, canonical_cat = _canonicalize_skill(
                    tok, category_override or "Tools & Platforms"
                )
                key = canonical_name.lower()
                if key not in found:
                    found[key] = Skill(name=canonical_name, category=canonical_cat)

    # 2. Scan full text against known skills dictionary (skip ambiguous 1-char 'C' unless in skills section)
    for skill_name, category, pattern in _SKILL_PATTERNS:
        if skill_name == "C" and not skills_text:
            continue
        if pattern.search(full_text):
            canonical_name, canonical_cat = _canonicalize_skill(skill_name, category)
            key = canonical_name.lower()
            if key not in found:
                found[key] = Skill(name=canonical_name, category=canonical_cat)

    return list(found.values())


def extract_education(education_text: str) -> List[Education]:
    """Parse education entries from the education section."""
    if not education_text:
        return []

    blocks = [b.strip() for b in re.split(r"\n\s*\n", education_text) if b.strip()]
    # If there are no blank lines separating entries, split on lines containing degree or institution markers
    if len(blocks) == 1:
        lines = [ln.strip() for ln in education_text.splitlines() if ln.strip()]
        grouped: List[List[str]] = []
        for ln in lines:
            is_new = bool(
                DEGREE_KEYWORDS_RE.search(ln)
                or re.search(r"\b(?:University|Institute|College|School|Academy)\b", ln, re.IGNORECASE)
            )
            if is_new and grouped and any(
                DEGREE_KEYWORDS_RE.search(x)
                or re.search(r"\b(?:University|Institute|College|School|Academy)\b", x, re.IGNORECASE)
                for x in grouped[-1]
            ):
                # Start new entry only if previous entry already has both or a date
                if any(DATE_RANGE_RE.search(x) or SINGLE_YEAR_RE.search(x) for x in grouped[-1]):
                    grouped.append([ln])
                    continue
            if not grouped:
                grouped.append([ln])
            else:
                grouped[-1].append(ln)
        blocks = ["\n".join(g) for g in grouped]

    entries: List[Education] = []
    for block in blocks:
        lines = [ln.lstrip("- ").strip() for ln in block.splitlines() if ln.strip()]
        if not lines:
            continue

        joined = " | ".join(lines)
        start_date, end_date = _split_date_range(joined)
        gpa_match = GPA_RE.search(joined)
        grade = gpa_match.group(1).strip() if gpa_match else None

        institution = None
        degree = None
        other_lines: List[str] = []

        for ln in lines:
            clean_ln = DATE_RANGE_RE.sub("", ln).strip(" |,-")
            if not institution and re.search(
                r"\b(?:University|Institute|College|School|Academy|IIT|NIT|MIT)\b", ln, re.IGNORECASE
            ):
                institution = clean_ln or ln
            elif not degree and DEGREE_KEYWORDS_RE.search(ln):
                degree = clean_ln or ln
            elif not GPA_RE.search(ln) and clean_ln and not DATE_RANGE_RE.fullmatch(ln.strip()):
                other_lines.append(clean_ln)

        if not institution:
            institution = DATE_RANGE_RE.sub("", lines[0]).strip(" |,-") or lines[0]
        if not degree and len(lines) > 1 and lines[1] != institution:
            degree = DATE_RANGE_RE.sub("", lines[1]).strip(" |,-") or None

        entries.append(
            Education(
                institution=institution,
                degree=degree,
                start_date=start_date,
                end_date=end_date,
                grade=grade,
                description=" ".join(other_lines) if other_lines else None,
            )
        )

    return entries


def extract_experience(experience_text: str) -> List[Experience]:
    """Parse work and internship experience entries."""
    if not experience_text:
        return []

    lines = [ln.strip() for ln in experience_text.splitlines() if ln.strip()]
    entries_raw: List[List[str]] = []

    for ln in lines:
        is_bullet = ln.startswith("- ")
        has_date = bool(DATE_RANGE_RE.search(ln))
        if not is_bullet and (has_date or not entries_raw):
            entries_raw.append([ln])
        elif not is_bullet and entries_raw and all(x.startswith("- ") for x in entries_raw[-1][1:]):
            # New non-bullet header after bullets of previous job
            if len(entries_raw[-1]) > 1:
                entries_raw.append([ln])
            else:
                entries_raw[-1].append(ln)
        else:
            if not entries_raw:
                entries_raw.append([ln])
            else:
                entries_raw[-1].append(ln)

    results: List[Experience] = []
    for group in entries_raw:
        header_lines = [ln for ln in group if not ln.startswith("- ")]
        highlights = [ln[2:].strip() for ln in group if ln.startswith("- ") and ln[2:].strip()]

        header_joined = " ".join(header_lines)
        start_date, end_date = _split_date_range(header_joined)

        company = None
        role = None

        if header_lines:
            first_clean = DATE_RANGE_RE.sub("", header_lines[0]).strip(" |,-–—")
            if " at " in first_clean.lower():
                parts = re.split(r"\s+at\s+", first_clean, maxsplit=1, flags=re.IGNORECASE)
                role = parts[0].strip()
                company = parts[1].strip()
            elif " | " in first_clean:
                parts = [p.strip() for p in first_clean.split("|") if p.strip()]
                role = parts[0] if parts else None
                company = parts[1] if len(parts) > 1 else parts[0]
            elif " - " in first_clean:
                parts = [p.strip() for p in first_clean.split(" - ") if p.strip()]
                role = parts[0] if parts else None
                company = parts[1] if len(parts) > 1 else parts[0]
            else:
                if len(header_lines) >= 2:
                    second_clean = DATE_RANGE_RE.sub("", header_lines[1]).strip(" |,-–—")
                    if any(kw in first_clean.lower() for kw in HEADLINE_ROLE_KEYWORDS):
                        role = first_clean
                        company = second_clean or first_clean
                    else:
                        company = first_clean
                        role = second_clean or None
                else:
                    company = first_clean or header_lines[0]

        if not company:
            continue

        results.append(
            Experience(
                company=company,
                role=role,
                start_date=start_date,
                end_date=end_date,
                highlights=highlights,
            )
        )

    return results


def extract_projects(projects_text: str) -> List[Project]:
    """Parse each project entry with title, description, highlights, technologies, and links."""
    if not projects_text:
        return []

    raw_lines = [ln.strip() for ln in projects_text.splitlines()]
    groups: List[List[str]] = []
    saw_blank = False

    for ln in raw_lines:
        if not ln:
            saw_blank = True
            continue

        is_bullet = ln.startswith("- ")
        is_numbered_title = bool(re.match(r"^\d+[.)]\s+\S+", ln))
        # A standalone URL line (e.g., "https://..." or "GitHub: https://...") belongs to the current project
        ln_without_urls = URL_RE.sub("", ln).strip(" |:-–—")
        is_only_url = bool(URL_RE.search(ln)) and (
            not ln_without_urls
            or ln_without_urls.lower() in {"github", "live", "demo", "live demo", "link", "url", "repo", "code", "website"}
        )
        has_pipe_header = "|" in ln and not is_only_url
        has_url_header = bool(URL_RE.search(ln)) and not is_only_url and not is_bullet
        is_tech_line = bool(
            re.match(r"^(?:tech(?:\s*stack)?|technologies|tools|stack)\s*[:\-]", ln, re.IGNORECASE)
        )
        # Sentence/continuation lines should stay attached to the current project, never become a project title
        looks_like_sentence = (
            not has_pipe_header
            and not is_numbered_title
            and (
                ln[0].islower()
                or len(ln) > 85
                or ln.endswith(".")
            )
        )

        if not groups:
            groups.append([ln])
        elif is_bullet or is_only_url or is_tech_line:
            groups[-1].append(ln)
        elif has_pipe_header or is_numbered_title or has_url_header:
            groups.append([ln])
        elif groups[-1][-1].startswith("- ") and looks_like_sentence:
            # Wrapped continuation line of the previous bullet point
            groups[-1][-1] = f"{groups[-1][-1]} {ln}"
        elif looks_like_sentence:
            groups[-1].append(ln)
        elif saw_blank:
            # Blank line followed by a short title-like line starts a new project
            groups.append([ln])
        elif any(x.startswith("- ") for x in groups[-1]):
            # Short non-bullet title after bullet points starts the next project
            groups.append([ln])
        else:
            groups[-1].append(ln)

        saw_blank = False

    projects: List[Project] = []
    for group in groups:
        raw_title_line = group[0].lstrip("- ").strip()
        raw_title_line = re.sub(r"^\d+[.)]\s*", "", raw_title_line)
        title_no_urls = URL_RE.sub("", raw_title_line).strip(" |,-–—")
        header_tech_tokens: List[str] = []

        if "|" in title_no_urls:
            title_parts = [p.strip() for p in title_no_urls.split("|") if p.strip()]
            link_labels = {"github", "live", "demo", "live demo", "link", "url", "repo", "code", "website"}
            filtered_parts = [
                p for p in title_parts
                if p.lower() not in link_labels and not re.fullmatch(r"(?:\d|19\d{2}|20\d{2})", p)
            ]
            title = filtered_parts[0] if filtered_parts else title_parts[0]
            # If the second pipe segment is a comma-separated tech stack (e.g., "FastAPI, Next.js, TypeScript")
            if len(filtered_parts) > 1 and "," in filtered_parts[1]:
                for tok in filtered_parts[1].split(","):
                    clean_tok = re.sub(r"\b(?:19|20)\d{2}\b", "", tok).strip(" |,-")
                    if clean_tok and len(clean_tok) <= 35:
                        header_tech_tokens.append(clean_tok)
        else:
            title = title_no_urls

        title = re.sub(r"\s+(?:19|20)\d{2}$", "", title).strip(" |,-–—")
        if not title:
            continue

        block_text = "\n".join(group)
        project_links: List[SocialLink] = []
        seen_urls: set[str] = set()
        github_url: Optional[str] = None
        live_url: Optional[str] = None

        for url_match in URL_RE.finditer(block_text):
            candidate = _normalize_url(url_match.group(0))
            key = candidate.lower().rstrip("/")
            if key in seen_urls:
                continue
            seen_urls.add(key)
            if "github.com" in key:
                # Prefer repository URL (github.com/user/repo) over bare profile URL
                path_parts = [p for p in key.split("github.com/", 1)[-1].split("/") if p]
                if len(path_parts) >= 2 and not github_url:
                    github_url = candidate
                    project_links.append(SocialLink(platform="GitHub", url=candidate, label="GitHub"))
            else:
                if not live_url:
                    live_url = candidate
                    project_links.append(SocialLink(platform="Live", url=candidate, label="Live Demo"))

        techs: List[str] = []
        seen_tech: set[str] = set()
        for tok in header_tech_tokens:
            if tok.lower() not in seen_tech:
                seen_tech.add(tok.lower())
                techs.append(tok)

        for skill_name, _, pattern in _SKILL_PATTERNS:
            if skill_name == "C":
                continue
            if pattern.search(block_text) and skill_name.lower() not in seen_tech:
                seen_tech.add(skill_name.lower())
                techs.append(skill_name)

        # Also capture explicit "Tech Stack: ..." tokens
        for ln in group[1:]:
            tech_match = re.match(
                r"^(?:tech(?:\s*stack)?|technologies|tools|stack)\s*[:\-]\s*(.+)$",
                ln.lstrip("- ").strip(),
                re.IGNORECASE,
            )
            if tech_match:
                for tok in re.split(r"[,|•/]+", tech_match.group(1)):
                    clean_tok = tok.strip()
                    if clean_tok and len(clean_tok) <= 35 and clean_tok.lower() not in seen_tech:
                        seen_tech.add(clean_tok.lower())
                        techs.append(clean_tok)

        highlights = [
            ln[2:].strip()
            for ln in group[1:]
            if ln.startswith("- ")
            and ln[2:].strip()
            and not re.match(
                r"^(?:tech(?:\s*stack)?|technologies|tools|stack)\s*[:\-]",
                ln[2:].strip(),
                re.IGNORECASE,
            )
        ]

        desc_lines: List[str] = []
        for ln in group[1:]:
            if ln.startswith("- "):
                continue
            if re.match(r"^(?:tech(?:\s*stack)?|technologies|tools|stack)\s*[:\-]", ln, re.IGNORECASE):
                continue
            cleaned_desc = URL_RE.sub("", ln).strip(" |,-")
            if cleaned_desc and cleaned_desc.lower() not in {"github", "live", "demo", "live demo", "link"}:
                desc_lines.append(cleaned_desc)

        description = " ".join(desc_lines) if desc_lines else None

        projects.append(
            Project(
                title=title,
                description=description,
                technologies=techs,
                github_url=github_url,
                live_url=live_url,
                links=project_links,
                highlights=highlights,
            )
        )

    return projects


def extract_certifications(cert_text: str) -> List[Certification]:
    """Parse certifications, courses, and licenses."""
    if not cert_text:
        return []

    certs: List[Certification] = []
    for raw_line in cert_text.splitlines():
        line = raw_line.lstrip("- ").strip()
        if not line:
            continue

        url_match = URL_RE.search(line)
        credential_url = _normalize_url(url_match.group(0)) if url_match else None
        line_no_url = URL_RE.sub("", line).strip(" |,-")

        date_match = SINGLE_YEAR_RE.search(line_no_url)
        date = date_match.group(0) if date_match else None

        parts = [p.strip() for p in re.split(r"\s*[|\-–—]\s*", line_no_url) if p.strip()]
        name = parts[0] if parts else line_no_url
        issuer = parts[1] if len(parts) > 1 and parts[1] != date else None

        if name:
            certs.append(
                Certification(
                    name=name,
                    issuer=issuer,
                    date=date,
                    credential_url=credential_url,
                )
            )
    return certs


def extract_achievements(ach_text: str) -> List[Achievement]:
    """Parse awards, honors, and achievements."""
    if not ach_text:
        return []

    achievements: List[Achievement] = []
    for raw_line in ach_text.splitlines():
        line = raw_line.lstrip("- ").strip()
        if not line:
            continue
        date_match = SINGLE_YEAR_RE.search(line)
        date = date_match.group(0) if date_match else None
        achievements.append(Achievement(title=line, date=date))
    return achievements
