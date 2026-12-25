"""The Knowledge file (Unit 7.0, ADR 0007): one SQLite file the sync writes and the Agent reads.

Raise `FORMAT_VERSION` with every change to the tables, and `CHUNKING_VERSION` when pages are cut
into chunks differently or sent to the embedding model in another form: either one rebuilds the
whole file.
"""

import hashlib
import sqlite3
from contextlib import closing
from pathlib import Path
from typing import Final

import sqlite_vec

FORMAT_VERSION: Final = 1
CHUNKING_VERSION: Final = 1
EMBEDDING_MODEL: Final = "gemini-embedding-2"
EMBEDDING_DIMENSIONS: Final = 768
# The title of the core's first row.
POLICY_TITLE: Final = "Answer policy"

TABLES: Final = {
    # One row: what the file was built from, and with what.
    "metadata": """
        CREATE TABLE metadata (
            id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
            format_version INTEGER NOT NULL,
            vault_commit TEXT NOT NULL,
            embedding_model TEXT NOT NULL,
            embedding_dimensions INTEGER NOT NULL,
            chunking_version INTEGER NOT NULL,
            built_at TEXT NOT NULL
        ) STRICT""",
    # `text` is the whole page. `updated` is a date (YYYY-MM-DD), `language` a code such as "en".
    "pages": """
        CREATE TABLE pages (
            id TEXT PRIMARY KEY CHECK (id <> ''),
            title TEXT NOT NULL CHECK (title <> ''),
            text TEXT NOT NULL CHECK (text <> ''),
            source TEXT,
            updated TEXT CHECK (updated IS NULL OR updated IS date(updated)),
            language TEXT NOT NULL CHECK (language <> ''),
            content_hash TEXT NOT NULL
        ) STRICT""",
    "page_tags": """
        CREATE TABLE page_tags (
            page_id TEXT NOT NULL REFERENCES pages (id) ON DELETE CASCADE,
            tag TEXT NOT NULL,
            PRIMARY KEY (page_id, tag)
        ) STRICT""",
    "related_pages": """
        CREATE TABLE related_pages (
            page_id TEXT NOT NULL REFERENCES pages (id) ON DELETE CASCADE,
            related_id TEXT NOT NULL REFERENCES pages (id) ON DELETE CASCADE,
            PRIMARY KEY (page_id, related_id)
        ) STRICT""",
    # `text` is a verbatim part of its page, without the title.
    "chunks": """
        CREATE TABLE chunks (
            id INTEGER PRIMARY KEY,
            page_id TEXT NOT NULL REFERENCES pages (id) ON DELETE CASCADE,
            position INTEGER NOT NULL,
            text TEXT NOT NULL CHECK (text <> ''),
            UNIQUE (page_id, position)
        ) STRICT""",
    # The keyword index: `rowid` is the chunk's id, `title` its page's title.
    "chunks_fts": """
        CREATE VIRTUAL TABLE chunks_fts USING fts5(
            title, text, tokenize = 'unicode61 remove_diacritics 2'
        )""",
    "chunk_vectors": f"""
        CREATE VIRTUAL TABLE chunk_vectors USING vec0(
            chunk_id INTEGER PRIMARY KEY,
            embedding float[{EMBEDDING_DIMENSIONS}] distance_metric=cosine
        )""",
    # What is always in the prompt, in this order: the answer policy, the main site
    # facts and all Covers.
    "core": """
        CREATE TABLE core (
            position INTEGER PRIMARY KEY,
            title TEXT NOT NULL,
            text TEXT NOT NULL CHECK (text <> '')
        ) STRICT""",
}


def page_hash(title: str, text: str) -> str:
    """Tells whether a page changed; an unchanged one keeps its vectors."""
    return hashlib.sha256(f"{title}\0{text}".encode()).hexdigest()


def create_tables(db: sqlite3.Connection) -> None:
    _load_vectors(db)
    db.execute("PRAGMA foreign_keys = ON")
    for statement in TABLES.values():
        db.execute(statement)


def create_knowledge(path: Path) -> sqlite3.Connection:
    """A new file with empty tables, open for writing. Raises `FileExistsError`."""
    path.touch(exist_ok=False)
    db = sqlite3.connect(path)
    create_tables(db)
    return db


def open_knowledge(path: Path) -> sqlite3.Connection:
    """An existing file, read-only."""
    db = sqlite3.connect(f"{path.resolve().as_uri()}?mode=ro", uri=True)
    _load_vectors(db)
    return db


def table_definitions(db: sqlite3.Connection) -> dict[str, str]:
    rows = db.execute("SELECT name, sql FROM sqlite_master WHERE type = 'table'")
    return {name: sql for name, sql in rows if name in TABLES}


def expected_definitions() -> dict[str, str]:
    with closing(sqlite3.connect(":memory:")) as db:
        create_tables(db)
        return table_definitions(db)


def _load_vectors(db: sqlite3.Connection) -> None:
    db.enable_load_extension(True)
    sqlite_vec.load(db)
    db.enable_load_extension(False)
