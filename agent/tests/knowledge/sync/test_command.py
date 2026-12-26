"""The command: its exit code and what it tells."""

from pathlib import Path

import pytest

from app.knowledge.store import KnowledgeStore, LocalStore
from app.knowledge.sync.bucket_store import BucketStore
from app.knowledge.sync.command import main
from tests.knowledge.sync.mock_bucket import MockBucket

ENVIRONMENT = {
    "GEMINI_API_KEY": "test-key",
    "MODEL_ARMOR_PROMPT_TEMPLATE": "projects/p/locations/europe-west1/templates/t",
}


def test_names_a_missing_setting(tmp_path: Path, capsys: pytest.CaptureFixture[str]) -> None:
    assert main(["--vault", str(tmp_path)], {}) == 1
    assert "GEMINI_API_KEY" in capsys.readouterr().err


def test_a_failed_sync_ends_with_an_error(
    tmp_path: Path, capsys: pytest.CaptureFixture[str], monkeypatch: pytest.MonkeyPatch
) -> None:
    # The check signs in to Google when it is created.
    monkeypatch.setattr("app.knowledge.sync.command.ModelArmorPageCheck", lambda _: None)
    assert main(["--vault", str(tmp_path), "--store", str(tmp_path / "store")], ENVIRONMENT) == 1
    assert "not a git checkout" in capsys.readouterr().err
    assert not (tmp_path / "store").exists()


def test_a_full_disk_ends_with_an_error(
    tmp_path: Path, capsys: pytest.CaptureFixture[str], monkeypatch: pytest.MonkeyPatch
) -> None:
    def fail(*_: object) -> None:
        raise OSError("No space left on device")

    monkeypatch.setattr("app.knowledge.sync.command.ModelArmorPageCheck", lambda _: None)
    monkeypatch.setattr("app.knowledge.sync.command.sync_knowledge", fail)
    assert main(["--vault", str(tmp_path)], ENVIRONMENT) == 1
    assert "sync failed: No space left" in capsys.readouterr().err


def test_an_unexpected_error_is_told_without_its_text(
    tmp_path: Path, capsys: pytest.CaptureFixture[str], monkeypatch: pytest.MonkeyPatch
) -> None:
    def fail(*_: object) -> None:
        raise KeyError("private words of a page")

    monkeypatch.setattr("app.knowledge.sync.command.ModelArmorPageCheck", lambda _: None)
    monkeypatch.setattr("app.knowledge.sync.command.sync_knowledge", fail)
    assert main(["--vault", str(tmp_path)], ENVIRONMENT) == 1
    told = capsys.readouterr()
    assert "private" not in told.err + told.out
    # Enough to find the place in the code.
    assert "KeyError" in told.err
    assert "test_command.py" in told.err


@pytest.mark.parametrize(
    ("target", "expected"), [("gs://a-bucket", BucketStore), ("a-folder", LocalStore)]
)
def test_publishes_to_a_bucket_or_a_folder(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch, target: str, expected: type
) -> None:
    opened: list[str] = []
    used: list[KnowledgeStore] = []

    def open_bucket(name: str) -> MockBucket:
        opened.append(name)
        return MockBucket()

    monkeypatch.setattr("app.knowledge.sync.command.open_bucket", open_bucket)
    monkeypatch.setattr("app.knowledge.sync.command.ModelArmorPageCheck", lambda _: None)
    monkeypatch.setattr(
        "app.knowledge.sync.command.sync_knowledge",
        lambda _vault, _site, store, *_: used.append(store),
    )
    assert main(["--vault", str(tmp_path), "--store", target], ENVIRONMENT) == 0
    assert [type(store) for store in used] == [expected]
    assert opened == (["a-bucket"] if expected is BucketStore else [])
