"""A small, complete Knowledge file for tests."""

import sqlite3
from contextlib import closing
from pathlib import Path

import sqlite_vec

from app.knowledge.schema import create_knowledge, page_hash

VECTOR = sqlite_vec.serialize_float32([1.0] + [0.0] * 767)


def fill(db: sqlite3.Connection) -> None:
    """Two pages, the first in two chunks."""
    db.execute(
        "INSERT INTO metadata (format_version, vault_commit, embedding_model, "
        "embedding_dimensions, chunking_version, built_at) "
        "VALUES (1, '4f66999', 'gemini-embedding-2', 768, 1, '2026-12-24T12:00:00+00:00')"
    )
    pages = [
        ("covers/kafka", "Kafka", "First part. Second part.", "https://kafka.apache.org"),
        ("site/about", "About", "Alex speaks German.", None),
    ]
    for page_id, title, text, source in pages:
        db.execute(
            "INSERT INTO pages (id, title, text, source, updated, language, content_hash) "
            "VALUES (?, ?, ?, ?, '2026-12-01', 'en', ?)",
            (page_id, title, text, source, page_hash(title, text)),
        )
    db.execute("INSERT INTO page_tags (page_id, tag) VALUES ('covers/kafka', 'messaging')")
    db.execute("INSERT INTO related_pages VALUES ('covers/kafka', 'site/about')")
    chunks = [
        (1, "covers/kafka", 0, "Kafka", "First part."),
        (2, "covers/kafka", 1, "Kafka", "Second part."),
        (3, "site/about", 0, "About", "Alex speaks German."),
    ]
    for chunk_id, page_id, position, title, text in chunks:
        db.execute(
            "INSERT INTO chunks (id, page_id, position, text) VALUES (?, ?, ?, ?)",
            (chunk_id, page_id, position, text),
        )
        db.execute(
            "INSERT INTO chunks_fts (rowid, title, text) VALUES (?, ?, ?)", (chunk_id, title, text)
        )
        db.execute("INSERT INTO chunk_vectors VALUES (?, ?)", (chunk_id, VECTOR))
    db.executemany(
        "INSERT INTO core (position, title, text) VALUES (?, ?, ?)",
        [(0, "Answer policy", "Speak as yourself."), (1, "Languages", "Alex speaks {German}.")],
    )


def write_knowledge(path: Path) -> Path:
    with closing(create_knowledge(path)) as db, db:
        fill(db)
    return path


def write_commit(tmp_path: Path, commit: str) -> Path:
    path = write_knowledge(tmp_path / f"{commit}.sqlite")
    with closing(sqlite3.connect(path)) as db, db:
        db.execute("UPDATE metadata SET vault_commit = ?", (commit,))
    return path
