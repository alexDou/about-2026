"""Cuts a page into chunks. Raise `CHUNKING_VERSION` when a page would be cut differently."""

import re
from typing import Final

MAX_CHUNK_BYTES: Final = 4096

_FENCE = re.compile(r"\s*(`{3,}|~{3,})([^`]*)")
_DEEPEST_HEADING = 6


def split_page(text: str) -> list[str]:
    """The whole page up to 4 KB; a longer one in parts, cut only at headings."""
    chunks: list[str] = []
    joined = ""
    for part in _split(text, level=1):
        if joined and _size(joined + part) > MAX_CHUNK_BYTES:
            chunks.append(joined)
            joined = ""
        joined += part
    return [chunk.strip() for chunk in (*chunks, joined)]


def _split(text: str, level: int) -> list[str]:
    """Verbatim parts that fit, as far as the page's headings allow."""
    if _size(text) <= MAX_CHUNK_BYTES or level > _DEEPEST_HEADING:
        return [text]
    return [part for section in _sections(text, level) for part in _split(section, level=level + 1)]


def _sections(text: str, level: int) -> list[str]:
    sections = [""]
    fence = ""
    for line in text.splitlines(keepends=True):
        if mark := _FENCE.fullmatch(line):
            if not fence:
                fence = mark[1]
            elif mark[1].startswith(fence) and not mark[2].strip():
                fence = ""
        if not fence and line.startswith("#" * level + " ") and not _is_only_heading(sections[-1]):
            sections.append("")
        sections[-1] += line
    return sections


def _is_only_heading(section: str) -> bool:
    """Or nothing yet. A heading stays with what follows it, even when that is the next heading."""
    content = section.strip()
    return not content or (content.startswith("#") and "\n" not in content)


def _size(text: str) -> int:
    return len(text.encode())
