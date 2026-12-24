"""The command: its exit code and what it tells."""

from pathlib import Path

import pytest

from app.knowledge.sync.command import main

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
