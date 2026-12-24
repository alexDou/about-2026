"""Loading the live Knowledge file at startup."""

import sqlite3
from contextlib import closing
from pathlib import Path

import pytest

from app.knowledge.loader import KnowledgeUnavailableError, load_knowledge
from app.knowledge.store import LocalStore
from app.knowledge.validator import validate_knowledge
from tests.knowledge.knowledge_file import write_commit


@pytest.fixture
def store(tmp_path: Path) -> LocalStore:
    store = LocalStore(tmp_path / "store")
    for commit in ("one", "two"):
        store.publish(write_commit(tmp_path, commit))
    return store


def loaded_commit(store: LocalStore, folder: Path) -> str:
    folder.mkdir()
    return load_knowledge(store, folder).metadata.vault_commit


def test_loads_the_live_file(store: LocalStore, tmp_path: Path) -> None:
    assert loaded_commit(store, tmp_path / "copy") == "two"


@pytest.mark.parametrize("damage", ["changed", "missing", "unreadable"])
def test_falls_back_to_the_previous_file(store: LocalStore, tmp_path: Path, damage: str) -> None:
    live = store.folder / store.versions()[0].file
    if damage == "changed":
        live.write_bytes(live.read_bytes() + b"x")
    elif damage == "missing":
        live.unlink()
    else:
        live.chmod(0)
    assert loaded_commit(store, tmp_path / "copy") == "one"


def test_a_file_of_another_embedding_model_is_not_used(
    store: LocalStore, tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    path = write_commit(tmp_path, "newer")
    metadata = validate_knowledge(path)
    with closing(sqlite3.connect(path)) as db, db:
        db.execute("UPDATE metadata SET embedding_model = 'another'")
    with monkeypatch.context() as patch:
        # As a sync of another version would have published it.
        patch.setattr("app.knowledge.store.validate_knowledge", lambda _: metadata)
        store.publish(path)
    assert loaded_commit(store, tmp_path / "copy") == "two"


def test_without_a_usable_file_there_is_no_knowledge(store: LocalStore, tmp_path: Path) -> None:
    for file in store.folder.glob("*.sqlite"):
        file.write_text("damaged")
    with pytest.raises(KnowledgeUnavailableError):
        load_knowledge(store, tmp_path)
    pointer = store.folder / "current.json"
    pointer.write_text("damaged")
    with pytest.raises(KnowledgeUnavailableError):
        load_knowledge(store, tmp_path)
    pointer.chmod(0)
    with pytest.raises(KnowledgeUnavailableError):
        load_knowledge(store, tmp_path)
    with pytest.raises(KnowledgeUnavailableError):
        load_knowledge(LocalStore(tmp_path / "empty"), tmp_path)
