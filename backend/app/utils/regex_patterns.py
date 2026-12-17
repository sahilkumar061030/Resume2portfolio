"""Compiled regular expressions and extensible dictionaries for rule-based resume parsing."""

import re
from typing import Dict, List

EMAIL_RE = re.compile(r"\b[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}\b")

PHONE_RE = re.compile(
    r"(?:(?:\+?\d{1,3}[\s\-.]?)?(?:\(?\d{2,4}\)?[\s\-.]?)?\d{3,5}[\s\-.]?\d{3,5}(?:[\s\-.]?\d{2,4})?)"
)

URL_RE = re.compile(
    r"(?:https?://|www\.)[^\s,;<>()\[\]\"']+",
    re.IGNORECASE,
)

GITHUB_RE = re.compile(
    r"(?:https?://)?(?:www\.)?github\.com/[A-Za-z0-9_.\-]+(?:/[A-Za-z0-9_.\-]+)?",
    re.IGNORECASE,
)

LINKEDIN_RE = re.compile(
    r"(?:https?://)?(?:[a-z]{2,3}\.)?linkedin\.com/(?:in|pub)/[A-Za-z0-9_.\-%]+/?",
    re.IGNORECASE,
)

DATE_RANGE_RE = re.compile(
    r"(?:"
    r"(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|"
    r"Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)"
    r"[\s.,'\-]*(?:\d{2,4})?"
    r"|\b(?:19|20)\d{2}\b"
    r")"
    r"\s*(?:-|–|—|to)\s*"
    r"(?:"
    r"(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|"
    r"Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)"
    r"[\s.,'\-]*(?:\d{2,4})?"
    r"|\b(?:19|20)\d{2}\b"
    r"|Present|Current|Now|Ongoing"
    r")",
    re.IGNORECASE,
)

SINGLE_YEAR_RE = re.compile(r"\b(?:19|20)\d{2}\b")

GPA_RE = re.compile(
    r"(?:CGPA|GPA|Grade|Percentage|Score)\s*[:\-]?\s*(\d+(?:\.\d+)?(?:\s*/\s*\d+(?:\.\d+)?|%)?)",
    re.IGNORECASE,
)

DEGREE_KEYWORDS_RE = re.compile(
    r"\b(?:B\.?Tech|B\.?E\.?|B\.?S\.?|B\.?Sc\.?|B\.?A\.?|B\.?Com|BCA|BBA|"
    r"M\.?Tech|M\.?E\.?|M\.?S\.?|M\.?Sc\.?|M\.?A\.?|MCA|MBA|Ph\.?D\.?|"
    r"Bachelor(?:'s)?|Master(?:'s)?|Associate|Diploma|High School|Secondary)\b",
    re.IGNORECASE,
)

LOCATION_RE = re.compile(
    r"\b([A-Z][a-zA-Z.\s]{1,25},\s*(?:[A-Z]{2}|[A-Z][a-zA-Z.\s]{2,25}))\b"
)

HEADLINE_ROLE_KEYWORDS = (
    "engineer",
    "developer",
    "architect",
    "scientist",
    "analyst",
    "designer",
    "manager",
    "consultant",
    "intern",
    "lead",
    "specialist",
    "administrator",
    "researcher",
    "programmer",
    "full stack",
    "fullstack",
    "frontend",
    "backend",
    "devops",
    "software",
)

# Extensible categorized skills dictionary
SKILLS_CATALOG: Dict[str, List[str]] = {
    "Languages": [
        "Python", "TypeScript", "JavaScript", "Java", "C++", "C#", "C", "Go", "Golang",
        "Rust", "Ruby", "PHP", "Swift", "Kotlin", "Scala", "R", "SQL", "Bash", "Shell",
        "HTML", "HTML5", "CSS", "CSS3", "Sass", "SCSS", "Dart",
    ],
    "Frontend": [
        "React", "React.js", "Next.js", "Vue", "Vue.js", "Nuxt.js", "Angular", "Svelte",
        "Tailwind CSS", "Tailwind", "Bootstrap", "Material UI", "MUI", "Chakra UI",
        "Redux", "Zustand", "React Router", "Vite", "Webpack", "jQuery",
    ],
    "Backend": [
        "FastAPI", "Django", "Flask", "Node.js", "Express", "Express.js", "NestJS",
        "Spring Boot", "Spring", "ASP.NET", ".NET", "Ruby on Rails", "GraphQL",
        "REST", "REST API", "gRPC", "Microservices", "Uvicorn", "Celery",
    ],
    "Databases": [
        "PostgreSQL", "Postgres", "MySQL", "SQLite", "MongoDB", "Redis", "Elasticsearch",
        "DynamoDB", "Firebase", "Firestore", "Supabase", "Oracle", "SQL Server", "Prisma",
        "SQLAlchemy",
    ],
    "Cloud & DevOps": [
        "AWS", "Azure", "GCP", "Google Cloud", "Docker", "Kubernetes", "Terraform",
        "CI/CD", "GitHub Actions", "Jenkins", "GitLab CI", "Nginx", "Linux",
        "Vercel", "Netlify", "Render", "Heroku", "Cloudflare",
    ],
    "Data & AI": [
        "PyTorch", "TensorFlow", "Scikit-learn", "Pandas", "NumPy", "Matplotlib",
        "spaCy", "NLTK", "OpenCV", "Hugging Face", "PyMuPDF", "Apache Spark", "Airflow",
        "Power BI", "Tableau", "Machine Learning", "Deep Learning", "NLP",
    ],
    "Tools & Testing": [
        "Git", "GitHub", "GitLab", "Bitbucket", "Pytest", "Vitest", "Jest",
        "React Testing Library", "Playwright", "Cypress", "Selenium", "Postman",
        "Swagger", "OpenAPI", "Jira", "Figma", "Pydantic", "Axios",
    ],
}
