"""Checks a Knowledge file: the sync before it publishes one, the Agent before it uses one."""

import sqlite3
from contextlib import closing
from pathlib import Path
from typing import Annotated, Literal

from pydantic import AwareDatetime, BaseModel, Field, ValidationError

from app.knowledge.schema import (
    CHUNKING_VERSION,
    EMBEDDING_DIMENSIONS,
    EMBEDDING_MODEL,
    FORMAT_VERSION,
    POLICY_TITLE,
    expected_definitions,
    open_knowledge,
    page_hash,
    table_definitions,
)

# Each finds rows that must not exist, and says what they mean.
_CONTENT_RULES = (
    (
        "SELECT id FROM pages WHERE id NOT IN (SELECT page_id FROM chunks)",
        "pages without a chunk",
    ),
    (
        "SELECT chunks.id FROM chunks JOIN pages ON pages.id = page_id "
        "WHERE instr(pages.text, chunks.text) = 0",
        "chunks that are not in their page",
    ),
    (
        "SELECT chunks.id, pages.title, chunks.text FROM chunks JOIN pages ON pages.id = page_id "
        "EXCEPT SELECT rowid, title, text FROM chunks_fts",
        "chunks missing from chunks_fts",
    ),
    (
        "SELECT rowid FROM chunks_fts EXCEPT SELECT id FROM chunks",
        "chunks_fts rows without a chunk",
    ),
    (
        "SELECT id FROM chunks EXCEPT SELECT chunk_id FROM chunk_vectors",
        "chunks missing from chunk_vectors",
    ),
    (
        "SELECT chunk_id FROM chunk_vectors EXCEPT SELECT id FROM chunks",
        "vectors without a chunk",
    ),
    (
        # All zeros, four bytes a dimension: such a vector has no distance to anything.
        "SELECT chunk_id FROM chunk_vectors "
        "JOIN metadata ON embedding = zeroblob(4 * embedding_dimensions)",
        "vectors without a direction",
    ),
)


class KnowledgeError(Exception):
    """The file cannot be used. The message names the problem, for the log."""


class KnowledgeMetadata(BaseModel):
    format_version: Literal[FORMAT_VERSION]
    vault_commit: Annotated[str, Field(min_length=1)]
    embedding_model: Literal[EMBEDDING_MODEL]
    embedding_dimensions: Literal[EMBEDDING_DIMENSIONS]
    chunking_version: Literal[CHUNKING_VERSION]
    built_at: AwareDatetime


def validate_knowledge(path: Path) -> KnowledgeMetadata:
    """The file's metadata, once the whole file is checked. Raises `KnowledgeError`."""
    try:
        with closing(open_knowledge(path)) as db:
            # First, so a file of another version is reported as that.
            metadata = _read_metadata(db)
            _check_tables(db)
            _check_content(db)
            return metadata
    except sqlite3.Error as error:
        raise KnowledgeError(f"unreadable: {error}") from error


def _read_metadata(db: sqlite3.Connection) -> KnowledgeMetadata:
    cursor = db.execute("SELECT * FROM metadata")
    row = cursor.fetchone()
    if row is None:
        raise KnowledgeError("metadata is empty")
    names = [column[0] for column in cursor.description]
    try:
        return KnowledgeMetadata.model_validate(dict(zip(names, row, strict=True)))
    except ValidationError as invalid:
        fields = ", ".join(str(error["loc"][0]) for error in invalid.errors())
        raise KnowledgeError(f"metadata does not fit: {fields}") from invalid


def _check_tables(db: sqlite3.Connection) -> None:
    found = table_definitions(db)
    wrong = [name for name, sql in expected_definitions().items() if found.get(name) != sql]
    if wrong:
        raise KnowledgeError(f"missing or changed tables: {', '.join(wrong)}")


def _check_content(db: sqlite3.Connection) -> None:
    [damage] = db.execute("PRAGMA quick_check(1)").fetchone()
    if damage != "ok":
        raise KnowledgeError(f"damaged: {damage}")
    broken = db.execute("PRAGMA foreign_key_check").fetchone()
    if broken:
        raise KnowledgeError(f"{broken[0]} points to a missing row in {broken[2]}")
    if db.execute("SELECT 1 FROM pages").fetchone() is None:
        raise KnowledgeError("no pages")
    first = db.execute("SELECT title FROM core ORDER BY position").fetchone()
    if first != (POLICY_TITLE,):
        # Without it the Agent would answer with no rules at all.
        raise KnowledgeError("core does not start with the answer policy")
    for page_id, title, text, content_hash in db.execute(
        "SELECT id, title, text, content_hash FROM pages"
    ):
        if page_hash(title, text) != content_hash:
            raise KnowledgeError(f"content_hash does not fit page {page_id}")
    for query, problem in _CONTENT_RULES:
        rows = db.execute(query).fetchall()
        if rows:
            raise KnowledgeError(f"{problem}: {', '.join(str(row[0]) for row in rows)}")
