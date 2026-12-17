"""In-memory PDF validation and text extraction service using PyMuPDF."""

from typing import List, Tuple
import pymupdf

from app.utils.errors import FileTooLargeError, InvalidFileError, PDFExtractionError

_ALLOWED_MIME_TYPES = {
    "application/pdf",
    "application/x-pdf",
    "application/octet-stream",
    "",
}


def validate_pdf_upload(
    filename: str | None,
    content_type: str | None,
    file_bytes: bytes,
    max_size_bytes: int,
    max_size_mb: int,
) -> None:
    """Validate uploaded PDF file extension, MIME type, size, and magic header."""
    if not filename or not filename.lower().endswith(".pdf"):
        raise InvalidFileError("Only PDF files (.pdf) are supported.", error_code="INVALID_EXTENSION")

    normalized_mime = (content_type or "").split(";")[0].strip().lower()
    if normalized_mime not in _ALLOWED_MIME_TYPES:
        raise InvalidFileError(
            "Invalid file content type. Please upload a valid PDF document.",
            error_code="INVALID_MIME_TYPE",
        )

    if not file_bytes:
        raise InvalidFileError("The uploaded PDF file is empty.", error_code="EMPTY_FILE")

    if len(file_bytes) > max_size_bytes:
        raise FileTooLargeError(max_size_mb)

    # Verify PDF magic bytes (%PDF-) within the first 1024 bytes
    if b"%PDF-" not in file_bytes[:1024]:
        raise InvalidFileError(
            "The uploaded file does not appear to be a valid PDF document.",
            error_code="INVALID_PDF_SIGNATURE",
        )


def _extract_page_text_with_links(page: pymupdf.Page) -> str:
    """Extract page text and append embedded PDF hyperlink URIs to their matching lines."""
    raw_text = page.get_text("text") or ""
    links = page.get_links() or []
    uri_entries: List[Tuple[float, float, str]] = []

    for link in links:
        uri = (link.get("uri") or "").strip()
        if not uri or not uri.lower().startswith(("http://", "https://")):
            continue
        rect = link.get("from")
        if rect is not None:
            uri_entries.append((rect.y0, rect.y1, uri))

    if not uri_entries:
        return raw_text

    # Map each line's approximate vertical span from text dict so we attach URIs to the right line
    text_dict = page.get_text("dict")
    # Sort lines top-to-bottom, then left-to-right so split bullet markers merge cleanly
    raw_lines_with_box: List[Tuple[float, float, float, str]] = []
    for block in text_dict.get("blocks", []):
        if block.get("type") != 0:
            continue
        for line in block.get("lines", []):
            spans_text = "".join(span.get("text", "") for span in line.get("spans", [])).strip()
            if not spans_text:
                continue
            bbox = line.get("bbox", (0, 0, 0, 0))
            raw_lines_with_box.append((bbox[0], bbox[1], bbox[3], spans_text))

    # Merge spans/lines that share the same visual row (e.g. standalone bullet icon + text)
    raw_lines_with_box.sort(key=lambda item: (round(item[1] / 3.0), item[0]))
    line_records: List[Tuple[float, float, str]] = []
    for _x0, y0, y1, text in raw_lines_with_box:
        if line_records and abs(y0 - line_records[-1][0]) <= 3.5:
            prev_y0, prev_y1, prev_text = line_records[-1]
            line_records[-1] = (min(prev_y0, y0), max(prev_y1, y1), f"{prev_text} {text}".strip())
        else:
            line_records.append((y0, y1, text))

    if not line_records:
        # Fallback: append URIs at the end of raw text if dict lines are unavailable
        extra = [uri for _, _, uri in uri_entries if uri not in raw_text]
        return raw_text + ("\n" + "\n".join(extra) if extra else "")

    # Assign each URI annotation to the single line with the closest vertical center
    line_uris_map: dict[int, List[str]] = {}
    used_uris: set[str] = set()
    for ly0, ly1, uri in uri_entries:
        link_cy = (ly0 + ly1) / 2.0
        best_idx = -1
        best_dist = float("inf")
        for idx, (y0, y1, _text) in enumerate(line_records):
            line_cy = (y0 + y1) / 2.0
            dist = abs(line_cy - link_cy)
            if dist < best_dist:
                best_dist = dist
                best_idx = idx
        if best_idx >= 0 and best_dist <= 14.0:
            existing = line_uris_map.setdefault(best_idx, [])
            if uri not in line_records[best_idx][2] and uri not in existing:
                existing.append(uri)
                used_uris.add(uri)

    output_lines: List[str] = []
    prev_y1: float | None = None
    for idx, (y0, y1, text) in enumerate(line_records):
        # Only insert a blank line on genuine paragraph/project gaps (not normal bullet spacing)
        if prev_y1 is not None:
            line_height = max(10.0, y1 - y0)
            if (y0 - prev_y1) > max(14.0, line_height * 1.15):
                output_lines.append("")
        prev_y1 = y1

        attached = line_uris_map.get(idx, [])
        if attached:
            output_lines.append(f"{text} {' '.join(attached)}")
        else:
            output_lines.append(text)

    # Append any remaining unmatched URIs
    leftover = [uri for _, _, uri in uri_entries if uri not in used_uris and uri not in raw_text]
    if leftover:
        output_lines.extend(leftover)

    return "\n".join(output_lines)


def extract_pages_from_pdf(file_bytes: bytes) -> List[str]:
    """Extract text per page (including embedded PDF link URIs) from an in-memory PDF buffer."""
    try:
        doc = pymupdf.open(stream=file_bytes, filetype="pdf")
    except Exception as exc:
        raise PDFExtractionError(
            "Unable to open PDF document. The file may be corrupted or malformed.",
            error_code="MALFORMED_PDF",
        ) from exc

    try:
        if doc.is_encrypted:
            raise PDFExtractionError(
                "Password-protected or encrypted PDFs are not supported.",
                error_code="ENCRYPTED_PDF",
            )

        if doc.page_count == 0:
            raise PDFExtractionError(
                "The uploaded PDF contains no pages.",
                error_code="EMPTY_PDF",
            )

        pages: List[str] = []
        for page in doc:
            text = _extract_page_text_with_links(page)
            pages.append(text)

        if not any(p.strip() for p in pages):
            raise PDFExtractionError(
                "No readable text could be extracted from this PDF. Scanned image-only PDFs are not supported.",
                error_code="NO_TEXT_FOUND",
            )

        return pages
    finally:
        doc.close()
