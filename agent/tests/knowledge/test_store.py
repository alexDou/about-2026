"""The store that holds the published Knowledge files (ADR 0007)."""

import shutil
import sqlite3
from contextlib import closing
from pathlib import Path

import pytest

from app.knowledge.store import LocalStore, StoreError
from app.knowledge.validator import KnowledgeError, validate_knowledge
from tests.knowledge.knowledge_file import write_knowledge


@pytest.fixture
def store(tmp_path: Path) -> LocalStore:
    return LocalStore(tmp_path / "store")


def knowledge(tmp_path: Path, commit: str) -> Path:
    path = write_knowledge(tmp_path / f"{commit}.sqlite")
    with closing(sqlite3.connect(path)) as db, db:
        db.execute("UPDATE metadata SET vault_commit = ?", (commit,))
    return path


def commits(store: LocalStore, tmp_path: Path) -> list[str]:
    """The Vault commit of every version the store offers, the live one first."""
    found = []
    for version in store.versions():
        copy = tmp_path / "copy.sqlite"
        store.fetch(version, copy)
        found.append(validate_knowledge(copy).vault_commit)
    return found


def test_a_new_store_has_no_versions(store: LocalStore) -> None:
    assert store.versions() == []


def test_the_last_published_file_is_live_and_the_last_three_are_kept(
    store: LocalStore, tmp_path: Path
) -> None:
    for commit in ("one", "two", "three", "four"):
        store.publish(knowledge(tmp_path, commit))
    assert commits(store, tmp_path) == ["four", "three", "two"]
    assert len(list(store.folder.glob("*.sqlite"))) == 3


def test_publishing_the_same_file_again_does_not_push_out_older_ones(
    store: LocalStore, tmp_path: Path
) -> None:
    store.publish(knowledge(tmp_path, "one"))
    two = knowledge(tmp_path, "two")
    for _ in range(3):
        store.publish(two)
    assert commits(store, tmp_path) == ["two", "one"]


def test_a_file_that_does_not_validate_leaves_the_live_one_untouched(
    store: LocalStore, tmp_path: Path
) -> None:
    store.publish(knowledge(tmp_path, "one"))
    broken = knowledge(tmp_path, "two")
    with closing(sqlite3.connect(broken)) as db, db:
        db.execute("DELETE FROM core")
    before = sorted(path.name for path in store.folder.iterdir())
    with pytest.raises(KnowledgeError, match="core"):
        store.publish(broken)
    assert sorted(path.name for path in store.folder.iterdir()) == before
    assert commits(store, tmp_path) == ["one"]


def test_a_run_that_breaks_off_before_the_pointer_moves_leaves_the_live_file(
    store: LocalStore, tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    store.publish(knowledge(tmp_path, "one"))

    def fail(*_: object) -> None:
        raise OSError("disk full")

    with monkeypatch.context() as patch:
        patch.setattr("app.knowledge.store.LocalStore._move_pointer", fail)
        with pytest.raises(OSError, match="disk full"):
            store.publish(knowledge(tmp_path, "two"))
    assert commits(store, tmp_path) == ["one"]


def test_a_changed_or_missing_file_is_not_handed_out(store: LocalStore, tmp_path: Path) -> None:
    store.publish(knowledge(tmp_path, "one"))
    [version] = store.versions()
    [published] = store.folder.glob("*.sqlite")
    shutil.copy(knowledge(tmp_path, "other"), published)
    with pytest.raises(StoreError, match="hash"):
        store.fetch(version, tmp_path / "copy.sqlite")
    assert not (tmp_path / "copy.sqlite").exists()
    published.unlink()
    with pytest.raises(StoreError, match="missing"):
        store.fetch(version, tmp_path / "copy.sqlite")


@pytest.mark.parametrize(
    "pointer", ["not json", '{"versions": [{"file": "../secret", "sha256": "0"}]}']
)
def test_a_damaged_pointer_is_reported(store: LocalStore, tmp_path: Path, pointer: str) -> None:
    store.publish(knowledge(tmp_path, "one"))
    (store.folder / "current.json").write_text(pointer)
    with pytest.raises(StoreError, match="pointer"):
        store.versions()
