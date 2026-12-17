"""Text cleaning and normalization utilities for extracted resume text."""

import re
import unicodedata
from typing import List


_BULLET_CHARS = ("\u2022", "\u25e6", "\u25aa", "\u25b8", "\u25ba", "\u2023", "\u2043", "●", "○", "■", "▪", "➢", "➤", "✓")
_PAGE_NUMBER_RE = re.compile(
    r"^\s*(?:page\s+\d+(?:\s*(?:of|/)\s*\d+)?|\d+\s*/\s*\d+|-\s*\d+\s*-)\s*$",
    re.IGNORECASE,
)
_REPEATED_SEP_RE = re.compile(r"^[\s\-_=~*•·]{3,}$")


def normalize_unicode(text: str) -> str:
    """Normalize unicode characters, ligatures, and smart punctuation."""
    normalized = unicodedata.normalize("NFKC", text)
    replacements = {
        "\u00a0": " ",
        "\u200b": "",
        "\ufeff": "",
        "\u2018": "'",
        "\u2019": "'",
        "\u201c": '"',
        "\u201d": '"',
        "\u2013": "-",
        "\u2014": "-",
        "\u2212": "-",
        "\ufb01": "fi",
        "\ufb02": "fl",
        "Auguest": "August",
        "auguest": "august",
        "Febuary": "February",
        "febuary": "february",
        "Septmber": "September",
    }
    for src, dst in replacements.items():
        normalized = normalized.replace(src, dst)
    return normalized


def clean_line(line: str) -> str:
    """Clean whitespace and standardize bullet markers on a single line."""
    stripped = re.sub(r"[ \t\r]+", " ", line).strip()
    if not stripped:
        return ""
    for bullet in _BULLET_CHARS:
        if stripped.startswith(bullet):
            stripped = "- " + stripped[len(bullet) :].strip()
            break
    return stripped


def remove_repeated_headers_footers(pages: List[str]) -> List[str]:
    """Remove lines that repeat verbatim at the top or bottom of multiple pages."""
    if len(pages) < 2:
        return pages

    top_lines: dict[str, int] = {}
    bottom_lines: dict[str, int] = {}

    split_pages = [[clean_line(ln) for ln in p.splitlines() if clean_line(ln)] for p in pages]
    for lines in split_pages:
        if not lines:
            continue
        top_lines[lines[0]] = top_lines.get(lines[0], 0) + 1
        bottom_lines[lines[-1]] = bottom_lines.get(lines[-1], 0) + 1

    repeated_tops = {ln for ln, count in top_lines.items() if count >= 2 and len(ln) < 80}
    repeated_bottoms = {ln for ln, count in bottom_lines.items() if count >= 2 and len(ln) < 80}

    cleaned_pages: List[str] = []
    for lines in split_pages:
        filtered = list(lines)
        if filtered and filtered[0] in repeated_tops:
            filtered = filtered[1:]
        if filtered and filtered[-1] in repeated_bottoms:
            filtered = filtered[:-1]
        cleaned_pages.append("\n".join(filtered))
    return cleaned_pages


def clean_resume_text(pages: List[str]) -> str:
    """Clean and join multi-page extracted PDF text while preserving section boundaries."""
    normalized_pages = [normalize_unicode(p) for p in pages]
    deduped_pages = remove_repeated_headers_footers(normalized_pages)

    cleaned_lines: List[str] = []
    blank_streak = 0

    for page_text in deduped_pages:
        for raw_line in page_text.splitlines():
            line = clean_line(raw_line)
            if not line:
                blank_streak += 1
                if blank_streak <= 1 and cleaned_lines:
                    cleaned_lines.append("")
                continue

            if _PAGE_NUMBER_RE.match(line) or _REPEATED_SEP_RE.match(line):
                continue

            blank_streak = 0
            cleaned_lines.append(line)

        if cleaned_lines and cleaned_lines[-1] != "":
            cleaned_lines.append("")

    while cleaned_lines and cleaned_lines[-1] == "":
        cleaned_lines.pop()

    return "\n".join(cleaned_lines)
