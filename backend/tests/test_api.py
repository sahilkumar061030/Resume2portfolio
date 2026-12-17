"""Integration tests for FastAPI endpoints."""

from fastapi.testclient import TestClient

from tests.conftest import build_pdf_bytes


def test_health_endpoint(client: TestClient):
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ok"
    assert "Resume2Portfolio" in data["app_name"]


def test_generate_portfolio_success(client: TestClient, sample_resume_text: str):
    pdf_bytes = build_pdf_bytes([sample_resume_text])
    response = client.post(
        "/api/resume/generate",
        files={"file": ("aarav_resume.pdf", pdf_bytes, "application/pdf")},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert data["profile"]["personal_info"]["name"] == "Aarav Sharma"
    assert data["profile"]["personal_info"]["email"] == "aarav.sharma@example.com"
    assert len(data["profile"]["skills"]) > 0
    assert len(data["profile"]["experience"]) == 2


def test_generate_portfolio_rejects_non_pdf(client: TestClient):
    response = client.post(
        "/api/resume/generate",
        files={"file": ("notes.txt", b"hello world", "text/plain")},
    )
    assert response.status_code == 400
    data = response.json()
    assert data["success"] is False
    assert data["error_code"] == "INVALID_EXTENSION"


def test_generate_portfolio_rejects_blank_pdf(client: TestClient):
    blank_pdf = build_pdf_bytes([""])
    response = client.post(
        "/api/resume/generate",
        files={"file": ("blank.pdf", blank_pdf, "application/pdf")},
    )
    assert response.status_code == 422
    data = response.json()
    assert data["success"] is False
    assert data["error_code"] == "NO_TEXT_FOUND"
