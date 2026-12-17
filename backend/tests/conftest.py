"""Shared pytest fixtures for generating synthetic in-memory PDFs."""

import pymupdf
import pytest
from fastapi.testclient import TestClient

from app.main import app


def build_pdf_bytes(pages: list[str]) -> bytes:
    """Create an in-memory PDF document with the given page texts."""
    doc = pymupdf.open()
    for page_text in pages:
        page = doc.new_page()
        page.insert_text((50, 50), page_text, fontsize=11)
    pdf_bytes = doc.tobytes()
    doc.close()
    return pdf_bytes


@pytest.fixture
def client() -> TestClient:
    """FastAPI test client fixture."""
    return TestClient(app)


@pytest.fixture
def sample_resume_text() -> str:
    """Synthetic full-featured resume text for parser and API tests."""
    return """Aarav Sharma
Senior Full Stack Engineer
Bengaluru, India | aarav.sharma@example.com | +91 98765 43210
github.com/aaravsharma | linkedin.com/in/aarav-sharma

SUMMARY
Product-focused Full Stack Engineer with 5+ years of experience building scalable web platforms with React, TypeScript, and FastAPI.

TECHNICAL SKILLS
Languages: Python, TypeScript, JavaScript, SQL
Frontend: React, Tailwind CSS, Vite
Backend: FastAPI, Node.js, PostgreSQL, Docker, AWS

PROFESSIONAL EXPERIENCE
Senior Software Engineer | CloudScale Labs | Jan 2022 - Present
- Architected microservices in FastAPI serving 50k daily active users.
- Led frontend migration to React and TypeScript, reducing bundle size by 35%.

Software Engineer | FinPulse Systems | Jun 2019 - Dec 2021
- Built automated reconciliation pipelines using Python and PostgreSQL.
- Implemented CI/CD workflows with GitHub Actions and Docker.

PROJECTS
Resume2Portfolio | https://github.com/aaravsharma/resume2portfolio | https://resume2portfolio.dev
- Built an automated PDF-to-portfolio generator using PyMuPDF, FastAPI, and React.

EDUCATION
Indian Institute of Technology Delhi
B.Tech in Computer Science and Engineering | 2015 - 2019 | CGPA: 8.9/10

CERTIFICATIONS
AWS Certified Solutions Architect - Amazon Web Services | 2023

ACHIEVEMENTS
Winner of National FinTech Hackathon 2021
"""
