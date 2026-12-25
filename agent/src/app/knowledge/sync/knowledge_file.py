"""Writes a Knowledge file, and reads back from the live one what the next file can keep."""

import sqlite3
from contextlib import closing
from dataclasses import dataclass, field
from datetime import UTC, datetime
from pathlib import Path
from typing import Final

from app.knowledge.schema import (
    CHUNKING_VERSION,
    EMBEDDING_DIMENSIONS,
    EMBEDDING_MODEL,
    FORMAT_VERSION,
    POLICY_TITLE,
    create_knowledge,
    open_knowledge,
    page_hash,
)
from app.knowledge.sync.page import Page
from app.knowledge.sync.site import PROFILE_ID
from app.knowledge.sync.vault import is_cover

_POLICY: Final = Path(__file__).with_name("policy.md")

# A chunk's text and its vector, as the file stores it.
type EmbeddedChunk = tuple[str, bytes]

# Everything the Agent can read: two files that agree here differ only in when they were built.
_CONTENT: Final = (
    "SELECT * FROM pages ORDER BY id",
    "SELECT * FROM page_tags ORDER BY page_id, tag",
    "SELECT * FROM related_pages ORDER BY page_id, related_id",
    "SELECT page_id, position, text FROM chunks ORDER BY page_id, position",
    "SELECT * FROM core ORDER BY position",
)


@dataclass(frozen=True)
class LiveKnowledge:
    """What the live file already holds; empty when there is none to build on."""

    chunks: dict[str, list[EmbeddedChunk]] = field(default_factory=dict)  # by the page's hash
    checked: frozenset[str] = frozenset()
    content: list[list[tuple]] | None = None


def hash_of(page: Page) -> str:
    return page_hash(page.title, page.text)


def text_to_check(title: str, source: str | None, tags: frozenset[str], text: str) -> str:
    """Everything of a page that can reach the model."""
    return "\n\n".join(part for part in (title, source, ", ".join(sorted(tags)), text) if part)


def read_live(path: Path) -> LiveKnowledge:
    """Expects a validated file."""
    chunks: dict[str, dict[int, EmbeddedChunk]] = {}
    with closing(open_knowledge(path)) as db:
        for content_hash, position, text, vector in db.execute(
            "SELECT content_hash, position, chunks.text, embedding FROM chunks "
            "JOIN pages ON pages.id = page_id JOIN chunk_vectors ON chunk_id = chunks.id "
            "ORDER BY position"
        ):
            # By position: two pages with the same title and text share one hash.
            chunks.setdefault(content_hash, {})[position] = (text, vector)
        tags: dict[str, set[str]] = {}
        for page_id, tag in db.execute("SELECT page_id, tag FROM page_tags"):
            tags.setdefault(page_id, set()).add(tag)
        checked = frozenset(
            text_to_check(title, source, frozenset(tags.get(page_id, ())), text)
            for page_id, title, source, text in db.execute(
                "SELECT id, title, source, text FROM pages"
            )
        )
    return LiveKnowledge(
        chunks={content_hash: list(parts.values()) for content_hash, parts in chunks.items()},
        checked=checked,
        content=read_content(path),
    )


def read_content(path: Path) -> list[list[tuple]]:
    with closing(open_knowledge(path)) as db:
        return [db.execute(query).fetchall() for query in _CONTENT]


def write_file(
    path: Path, commit: str, pages: list[Page], chunks: dict[str, list[EmbeddedChunk]]
) -> None:
    with closing(create_knowledge(path)) as db, db:
        db.execute(
            "INSERT INTO metadata (format_version, vault_commit, embedding_model, "
            "embedding_dimensions, chunking_version, built_at) VALUES (?, ?, ?, ?, ?, ?)",
            (
                FORMAT_VERSION,
                commit,
                EMBEDDING_MODEL,
                EMBEDDING_DIMENSIONS,
                CHUNKING_VERSION,
                datetime.now(UTC).isoformat(timespec="seconds"),
            ),
        )
        for page in pages:
            _write_page(db, page, chunks[hash_of(page)])
        # Last: a link may lead to a page further down.
        db.executemany(
            "INSERT INTO related_pages (page_id, related_id) VALUES (?, ?)",
            [(page.id, other) for page in pages for other in sorted(page.related)],
        )
        core = [
            (POLICY_TITLE, _POLICY.read_text(encoding="utf-8")),
            *((page.title, page.text) for page in pages if page.id == PROFILE_ID or is_cover(page)),
        ]
        db.executemany(
            "INSERT INTO core (position, title, text) VALUES (?, ?, ?)",
            [(position, title, text) for position, (title, text) in enumerate(core)],
        )


def _write_page(db: sqlite3.Connection, page: Page, chunks: list[EmbeddedChunk]) -> None:
    db.execute(
        "INSERT INTO pages (id, title, text, source, updated, language, content_hash) "
        "VALUES (?, ?, ?, ?, ?, ?, ?)",
        (page.id, page.title, page.text, page.source, page.updated, page.language, hash_of(page)),
    )
    db.executemany(
        "INSERT INTO page_tags (page_id, tag) VALUES (?, ?)",
        [(page.id, tag) for tag in sorted(page.tags)],
    )
    for position, (text, vector) in enumerate(chunks):
        chunk = db.execute(
            "INSERT INTO chunks (page_id, position, text) VALUES (?, ?, ?)",
            (page.id, position, text),
        ).lastrowid
        db.execute(
            "INSERT INTO chunks_fts (rowid, title, text) VALUES (?, ?, ?)",
            (chunk, page.title, text),
        )
        db.execute("INSERT INTO chunk_vectors (chunk_id, embedding) VALUES (?, ?)", (chunk, vector))
