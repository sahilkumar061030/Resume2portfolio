"""Unit tests for rule-based resume parsing and section extraction."""

from app.services.resume_parser import parse_resume_pages


def test_full_resume_parsing(sample_resume_text: str):
    profile = parse_resume_pages([sample_resume_text])

    assert profile.personal_info.name == "Aarav Sharma"
    assert profile.personal_info.headline == "Senior Full Stack Engineer"
    assert profile.personal_info.email == "aarav.sharma@example.com"
    assert profile.personal_info.phone is not None
    assert "98765" in profile.personal_info.phone
    assert profile.personal_info.location == "Bengaluru, India"
    assert profile.personal_info.about is not None
    assert "Full Stack Engineer" in profile.personal_info.about

    platforms = {link.platform for link in profile.social_links}
    assert "GitHub" in platforms
    assert "LinkedIn" in platforms

    skill_names = {s.name for s in profile.skills}
    assert {"Python", "TypeScript", "React", "FastAPI", "Docker"}.issubset(skill_names)

    assert len(profile.experience) == 2
    assert profile.experience[0].company == "CloudScale Labs"
    assert profile.experience[0].role == "Senior Software Engineer"
    assert len(profile.experience[0].highlights) == 2

    assert len(profile.projects) >= 1
    assert profile.projects[0].title == "Resume2Portfolio"
    assert profile.projects[0].github_url == "https://github.com/aaravsharma/resume2portfolio"
    assert profile.projects[0].live_url == "https://resume2portfolio.dev"

    assert len(profile.education) == 1
    assert "Indian Institute of Technology Delhi" in profile.education[0].institution
    assert profile.education[0].grade == "8.9/10"

    assert len(profile.certifications) == 1
    assert "AWS Certified Solutions Architect" in profile.certifications[0].name

    assert len(profile.achievements) == 1
    assert "National FinTech Hackathon" in profile.achievements[0].title


def test_multiple_projects_with_tech_and_links():
    resume_text = """Alex Rivera
Full Stack Developer
alex@example.com

PROJECTS
1. DevBoard | GitHub | Live Demo https://github.com/alex/devboard https://devboard.app
Tech Stack: React, TypeScript, Tailwind CSS
- Built real-time kanban board with drag-and-drop columns.
- Added keyboard shortcuts and responsive mobile views.

2. FinTrack API | https://github.com/alex/fintrack
Automated expense categorization service in FastAPI and PostgreSQL.
"""
    profile = parse_resume_pages([resume_text])
    assert len(profile.projects) == 2

    p1 = profile.projects[0]
    assert p1.title == "DevBoard"
    assert p1.github_url == "https://github.com/alex/devboard"
    assert p1.live_url == "https://devboard.app"
    assert len(p1.highlights) == 2
    assert {"React", "TypeScript", "Tailwind CSS"}.issubset(set(p1.technologies))

    p2 = profile.projects[1]
    assert p2.title == "FinTrack API"
    assert p2.github_url == "https://github.com/alex/fintrack"
    assert p2.description is not None and "expense categorization" in p2.description


def test_three_projects_with_standalone_urls_keep_links_separate():
    resume_text = """Rohan Verma
Software Engineer
rohan@example.com

PROJECTS
1. CloudDocs
- Built collaborative markdown editor with WebSockets.
GitHub: https://github.com/rohan/clouddocs
Live: https://clouddocs.example.com

2. PricePulse
- Real-time price tracker using Python and FastAPI.
https://github.com/rohan/pricepulse

3. PortfolioGen
- Automated PDF parser and portfolio builder.
https://portfoliogen.example.com
"""
    profile = parse_resume_pages([resume_text])
    assert len(profile.projects) == 3

    assert profile.projects[0].title == "CloudDocs"
    assert profile.projects[0].github_url == "https://github.com/rohan/clouddocs"
    assert profile.projects[0].live_url == "https://clouddocs.example.com"
    assert len(profile.projects[0].links) == 2

    assert profile.projects[1].title == "PricePulse"
    assert profile.projects[1].github_url == "https://github.com/rohan/pricepulse"
    assert profile.projects[1].live_url is None
    assert len(profile.projects[1].links) == 1

    assert profile.projects[2].title == "PortfolioGen"
    assert profile.projects[2].github_url is None
    assert profile.projects[2].live_url == "https://portfoliogen.example.com"
    assert len(profile.projects[2].links) == 1


def test_three_pipe_projects_with_wrapped_bullets_and_tech_headers():
    resume_text = """Sahil Kumar
+91-9057541181 | sahilkumarverma23@gmail.com | linkedin.com/in/sahil-kumar | github.com/sahilkumar061030

Education
Indian Institute of Information Technology, Kota August 2023 - Present
B.Tech in Electronics and Communication Engineering 2023 - 2027

Relevant Coursework
- Data Structures & Algorithms - Object-Oriented Programming

Projects
VedaAI - AI Assessment Creator | Next.js 14, Express.js, MongoDB, Redis, GPT-4o, Socket.IO | https://veda-ai-frontend-kappa.vercel.app/ | https://github.com/sahilkumar061030/veda_ai 2025
- Built an LLM-powered SaaS platform integrating GPT-4o via the OpenAI API to automate AI-driven
assessment generation, reducing manual assessment creation time by 50%+.
- Engineered asynchronous AI job processing using BullMQ and Redis workers, reducing request timeouts
by 95% and enabling a scalable, queue-based architecture.

VideoMind-AI | FastAPI, Next.js, TypeScript, HuggingFace Embeddings, Vector Search, FAISS, Gemini | https://videomind.example.com | https://github.com/sahilkumar061030/videomind 2026
- Built a full-stack RAG application for YouTube transcripts, using semantic vector search to generate
context-grounded LLM responses with clickable timestamp sources.
- Implemented HuggingFace embeddings and FAISS vector search for semantic retrieval (<1s).

EduStack - Full-Stack LMS | Node.js, Express.js, MongoDB, React.js, JWT | https://edustack.example.com | https://github.com/sahilkumar061030/edustack 2025
- Engineered a scalable MERN Learning Management System, empowering 10+ users with seamless course
management, an interactive quiz system, and integrated payment solutions.
- Secured the app with JWT + bcrypt and role-based access control (Admin/Student).

Technical Skills
Languages: C++, C, Python, Java, SQL
Databases: MongoDB, MySQL

Achievements & Certifications
Introduction to NLP (2025): Certified in text preprocessing, tokenisation, and NLP model fundamentals.
"""
    profile = parse_resume_pages([resume_text])
    assert len(profile.projects) == 3

    assert "VedaAI" in profile.projects[0].title
    assert profile.projects[0].github_url == "https://github.com/sahilkumar061030/veda_ai"
    assert profile.projects[0].live_url == "https://veda-ai-frontend-kappa.vercel.app/"
    assert len(profile.projects[0].highlights) == 2
    assert "assessment generation, reducing manual assessment creation time by 50%+." in profile.projects[0].highlights[0]
    assert profile.projects[0].description is None

    assert "VideoMind-AI" in profile.projects[1].title
    assert profile.projects[1].github_url == "https://github.com/sahilkumar061030/videomind"
    assert profile.projects[1].live_url == "https://videomind.example.com"
    assert len(profile.projects[1].highlights) == 2

    assert "EduStack" in profile.projects[2].title
    assert profile.projects[2].github_url == "https://github.com/sahilkumar061030/edustack"
    assert profile.projects[2].live_url == "https://edustack.example.com"
    assert len(profile.projects[2].highlights) == 2

    # Ensure Achievements & Certifications did not leak into Technical Skills
    skill_cats = {s.category for s in profile.skills}
    assert "Achievements & Certifications" not in skill_cats


def test_missing_sections_return_empty_or_null():
    minimal_text = """Maya Lin
Backend Developer
maya@example.com
"""
    profile = parse_resume_pages([minimal_text])
    assert profile.personal_info.name == "Maya Lin"
    assert profile.personal_info.email == "maya@example.com"
    assert profile.education == []
    assert profile.experience == []
    assert profile.projects == []
    assert profile.certifications == []
    assert profile.achievements == []
