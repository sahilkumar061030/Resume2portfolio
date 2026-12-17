"""Resume upload and portfolio generation routes."""

from fastapi import APIRouter, Depends, File, UploadFile

from app.core.config import Settings, get_settings
from app.schemas.profile import GeneratePortfolioResponse
from app.services.pdf_service import extract_pages_from_pdf, validate_pdf_upload
from app.services.resume_parser import parse_resume_pages

router = APIRouter(prefix="/resume", tags=["Resume"])


@router.post("/generate", response_model=GeneratePortfolioResponse)
async def generate_portfolio(
    file: UploadFile = File(...),
    settings: Settings = Depends(get_settings),
) -> GeneratePortfolioResponse:
    """Validate an uploaded PDF resume, extract text in-memory, and return structured profile JSON."""
    file_bytes = await file.read()

    validate_pdf_upload(
        filename=file.filename,
        content_type=file.content_type,
        file_bytes=file_bytes,
        max_size_bytes=settings.max_file_size_bytes,
        max_size_mb=settings.max_file_size_mb,
    )

    pages = extract_pages_from_pdf(file_bytes)
    profile = parse_resume_pages(pages)

    return GeneratePortfolioResponse(
        success=True,
        message="Portfolio generated successfully",
        profile=profile,
    )
