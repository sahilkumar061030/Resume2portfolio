"""Unit tests for PDF validation and PyMuPDF text extraction."""

import pytest

from app.services.pdf_service import extract_pages_from_pdf, validate_pdf_upload
from app.utils.errors import FileTooLargeError, InvalidFileError, PDFExtractionError
from tests.conftest import build_pdf_bytes


def test_valid_single_page_pdf_extraction():
    pdf_bytes = build_pdf_bytes(["Jane Doe\nSoftware Engineer\njane@example.com"])
    validate_pdf_upload("resume.pdf", "application/pdf", pdf_bytes, 10 * 1024 * 1024, 10)
    pages = extract_pages_from_pdf(pdf_bytes)
    assert len(pages) == 1
    assert "Jane Doe" in pages[0]
    assert "jane@example.com" in pages[0]


def test_multi_page_pdf_extraction():
    pdf_bytes = build_pdf_bytes(["Page One Content", "Page Two Content"])
    pages = extract_pages_from_pdf(pdf_bytes)
    assert len(pages) == 2
    assert "Page One Content" in pages[0]
    assert "Page Two Content" in pages[1]


def test_invalid_extension_rejected():
    with pytest.raises(InvalidFileError) as exc:
        validate_pdf_upload("resume.docx", "application/pdf", b"%PDF-1.4", 1024, 1)
    assert exc.value.error_code == "INVALID_EXTENSION"


def test_invalid_mime_type_rejected():
    with pytest.raises(InvalidFileError) as exc:
        validate_pdf_upload("resume.pdf", "text/plain", b"%PDF-1.4", 1024, 1)
    assert exc.value.error_code == "INVALID_MIME_TYPE"


def test_empty_file_rejected():
    with pytest.raises(InvalidFileError) as exc:
        validate_pdf_upload("resume.pdf", "application/pdf", b"", 1024, 1)
    assert exc.value.error_code == "EMPTY_FILE"


def test_oversized_file_rejected():
    with pytest.raises(FileTooLargeError) as exc:
        validate_pdf_upload("resume.pdf", "application/pdf", b"%PDF-" + b"a" * 2048, 1024, 1)
    assert exc.value.status_code == 413


def test_fake_pdf_signature_rejected():
    with pytest.raises(InvalidFileError) as exc:
        validate_pdf_upload("resume.pdf", "application/pdf", b"NOT_A_PDF_FILE", 1024, 1)
    assert exc.value.error_code == "INVALID_PDF_SIGNATURE"


def test_malformed_pdf_raises_extraction_error():
    with pytest.raises(PDFExtractionError) as exc:
        extract_pages_from_pdf(b"%PDF-1.4 corrupted binary garbage")
    assert exc.value.error_code == "MALFORMED_PDF"


def test_blank_pdf_raises_no_text_error():
    pdf_bytes = build_pdf_bytes([""])
    with pytest.raises(PDFExtractionError) as exc:
        extract_pages_from_pdf(pdf_bytes)
    assert exc.value.error_code == "NO_TEXT_FOUND"


def test_embedded_pdf_hyperlink_annotations_extracted():
    import pymupdf

    doc = pymupdf.open()
    page = doc.new_page()
    page.insert_text((50, 50), "PROJECTS\nMyApp | GitHub | Live", fontsize=11)
    page.insert_link(
        {
            "kind": pymupdf.LINK_URI,
            "from": pymupdf.Rect(50, 55, 220, 75),
            "uri": "https://github.com/demo/myapp",
        }
    )
    pdf_bytes = doc.tobytes()
    doc.close()

    pages = extract_pages_from_pdf(pdf_bytes)
    assert "https://github.com/demo/myapp" in pages[0]
