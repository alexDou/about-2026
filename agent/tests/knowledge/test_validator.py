"""Contract test: the Knowledge file the sync writes and the Agent reads (ADR 0007)."""

import sqlite3
from contextlib import closing
from datetime import UTC, datetime
from pathlib import Path

import pytest
import sqlite_vec

from app.knowledge.schema import create_knowledge, open_knowledge, page_hash
from app.knowledge.validator import KnowledgeError, validate_knowledge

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
    db.execute("INSERT INTO core (position, title, text) VALUES (0, 'Languages', 'German.')")


@pytest.fixture
def path(tmp_path: Path) -> Path:
    path = tmp_path / "know ledge#1.sqlite"
    with closing(create_knowledge(path)) as db, db:
        fill(db)
    return path


def change(path: Path, *statements: str) -> None:
    with closing(sqlite3.connect(path)) as db, db:
        db.enable_load_extension(True)
        sqlite_vec.load(db)
        for statement in statements:
            db.execute(statement)


def test_a_complete_file_passes_and_tells_where_it_comes_from(path: Path) -> None:
    metadata = validate_knowledge(path)
    assert metadata.model_dump() == {
        "format_version": 1,
        "vault_commit": "4f66999",
        "embedding_model": "gemini-embedding-2",
        "embedding_dimensions": 768,
        "chunking_version": 1,
        "built_at": datetime(2026, 12, 24, 12, tzinfo=UTC),
    }


@pytest.mark.parametrize(
    ("statement", "problem"),
    [
        ("UPDATE metadata SET format_version = 2", "format_version"),
        ("UPDATE metadata SET embedding_model = 'other'", "embedding_model"),
        ("UPDATE metadata SET embedding_dimensions = 3072", "embedding_dimensions"),
        ("UPDATE metadata SET chunking_version = 2", "chunking_version"),
        ("UPDATE metadata SET built_at = 'yesterday'", "built_at"),
        ("UPDATE metadata SET vault_commit = ''", "vault_commit"),
        ("DELETE FROM metadata", "metadata"),
        ("DROP TABLE page_tags", "page_tags"),
        ("ALTER TABLE pages ADD COLUMN author TEXT", "pages"),
        ("DELETE FROM core", "core"),
        ("DELETE FROM chunks WHERE page_id = 'site/about'", "site/about"),
        ("DELETE FROM chunks_fts WHERE rowid = 2", "chunks_fts"),
        ("UPDATE chunks_fts SET text = 'Else' WHERE rowid = 2", "chunks_fts"),
        ("DELETE FROM chunk_vectors WHERE chunk_id = 2", "chunk_vectors"),
        ("INSERT INTO chunk_vectors SELECT 9, embedding FROM chunk_vectors LIMIT 1", "vectors"),
        (
            "UPDATE chunk_vectors SET embedding = zeroblob(3072) WHERE chunk_id = 2",
            "without a direction: 2",
        ),
        ("UPDATE pages SET text = 'Changed' WHERE id = 'covers/kafka'", "covers/kafka"),
        ("UPDATE related_pages SET related_id = 'gone'", "related_pages"),
    ],
)
def test_names_what_is_wrong(path: Path, statement: str, problem: str) -> None:
    change(path, statement)
    with pytest.raises(KnowledgeError, match=problem):
        validate_knowledge(path)


def test_refuses_a_chunk_that_is_not_from_its_page(path: Path) -> None:
    change(
        path,
        "UPDATE chunks SET text = 'Old part.' WHERE id = 2",
        "UPDATE chunks_fts SET text = 'Old part.' WHERE rowid = 2",
    )
    with pytest.raises(KnowledgeError, match="not in their page: 2"):
        validate_knowledge(path)


def test_refuses_a_file_without_pages(tmp_path: Path) -> None:
    path = tmp_path / "empty.sqlite"
    with closing(create_knowledge(path)) as db, db:
        fill(db)
        db.execute("DELETE FROM chunk_vectors")
        db.execute("DELETE FROM chunks_fts")
        # Chunks, tags and links go with their page.
        db.execute("DELETE FROM pages")
    with pytest.raises(KnowledgeError, match="pages"):
        validate_knowledge(path)


def test_refuses_what_is_not_a_knowledge_file(tmp_path: Path) -> None:
    with pytest.raises(KnowledgeError):
        validate_knowledge(tmp_path / "missing.sqlite")
    assert not (tmp_path / "missing.sqlite").exists()
    text = tmp_path / "text.sqlite"
    text.write_text("not a database " * 100)
    with pytest.raises(KnowledgeError):
        validate_knowledge(text)


def test_the_file_is_opened_read_only(path: Path) -> None:
    with closing(open_knowledge(path)) as db, pytest.raises(sqlite3.OperationalError):
        db.execute("DELETE FROM pages")


def test_a_vector_of_another_size_cannot_be_written(path: Path) -> None:
    short = sqlite_vec.serialize_float32([1.0])
    with (
        closing(create_knowledge(path.with_name("new.sqlite"))) as db,
        pytest.raises(sqlite3.OperationalError, match="768"),
    ):
        db.execute("INSERT INTO chunk_vectors VALUES (1, ?)", (short,))


def test_never_writes_into_an_existing_file(path: Path) -> None:
    with pytest.raises(FileExistsError):
        create_knowledge(path)


def test_both_indexes_find_a_chunk(path: Path) -> None:
    with closing(open_knowledge(path)) as db:
        words = db.execute("SELECT rowid FROM chunks_fts WHERE chunks_fts MATCH 'german'")
        assert words.fetchall() == [(3,)]
        near = db.execute(
            "SELECT chunk_id, distance FROM chunk_vectors WHERE embedding MATCH ? AND k = 3",
            (VECTOR,),
        )
        assert sorted(near.fetchall()) == [(1, 0.0), (2, 0.0), (3, 0.0)]


def test_the_hash_covers_title_and_text() -> None:
    hashes = {page_hash("A", "B"), page_hash("A", "C"), page_hash("C", "B"), page_hash("AB", "")}
    assert len(hashes) == 4
    assert page_hash("A", "B") == page_hash("A", "B")
