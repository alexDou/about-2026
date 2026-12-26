"""Reading the Vault's pages: their formats, and what is wrong with one."""

from pathlib import Path

import pytest

from app.knowledge.sync.errors import SyncError
from app.knowledge.sync.page import Page
from app.knowledge.sync.vault import read_commit, read_vault
from tests.knowledge.sync.fixture_sources import commit, create_vault, git, write_pages


@pytest.fixture
def vault(tmp_path: Path) -> Path:
    return create_vault(tmp_path / "vault")


def read(vault: Path, page_id: str) -> Page:
    [page] = [page for page in read_vault(vault) if page.id == page_id]
    return page


def test_reads_a_page_with_bold_lines(vault: Path) -> None:
    page = read(vault, "experiences/2026-12-19-build-or-buy")
    assert (page.title, page.text) == ("Build or buy", "I buy when it fits.")
    assert (page.source, page.updated, page.tags) == ("Owner", "2026-12-19", {"experience"})


def test_bold_lines_without_a_field_of_their_own_stay_in_the_text(vault: Path) -> None:
    page = read(vault, "concepts/clean-architecture")
    assert (page.source, page.updated) == ('"Clean Architecture" (2017)', None)
    assert page.text.startswith("**Author:** Robert C. Martin\n\n---\n\n## Core")


def test_reads_a_page_with_front_matter(vault: Path) -> None:
    page = read(vault, "wiki/entities/kefir")
    assert (page.title, page.updated) == ("Kefir: a drink", "2026-09-04")
    assert page.text == "Good for the gut, see [[garlic]] and [[hermes-environment]]."
    assert page.tags == {"entity", "health", "nutrition"}
    # Raw intake files are not a source a Visitor can open.
    assert page.source == "https://example.com/watch?v=kefir"
    assert read(vault, "wiki/entities/garlic").source is None


def test_a_single_value_counts_as_a_list_of_one(vault: Path) -> None:
    text = "---\ntitle: Tea\ntags: health\nsources: https://example.com/tea\n---\n\nHot.\n"
    write_pages(vault, {"wiki/recipes/tea.md": text})
    page = read(vault, "wiki/recipes/tea")
    assert (page.tags, page.source) == ({"health"}, "https://example.com/tea")


def test_links_lead_to_synced_pages_of_the_same_part_of_the_vault(vault: Path) -> None:
    assert read(vault, "concepts/clean-architecture").related == {
        "concepts/ideas/composio",
        "concepts/onion-architecture",
        "concepts/solid",
    }
    assert read(vault, "wiki/entities/kefir").related == {"wiki/entities/garlic"}


def test_a_link_inside_a_table_is_a_link(vault: Path) -> None:
    write_pages(vault, {"concepts/table.md": "# Table\n\n| [[solid\\|the principles]] |\n"})
    assert read(vault, "concepts/table").related == {"concepts/solid"}


@pytest.mark.parametrize(
    ("text", "problem"),
    [
        ("No title here.\n", "title"),
        ("# Title only\n", "text"),
        ("# Title\n\n**Date:** soon\n\n---\n\nText.\n", "date"),
        ("---\ntitle: [broken\n---\n\nText.\n", "front matter"),
        ("---\n- a list\n---\n\nText.\n", "front matter"),
        ("---\ntitle: Never closed\n\nText.\n", "front matter"),
    ],
)
def test_a_page_that_cannot_be_read_is_named(vault: Path, text: str, problem: str) -> None:
    write_pages(vault, {"concepts/solid.md": text})
    with pytest.raises(SyncError, match=f"concepts/solid.*{problem}"):
        read_vault(vault)


@pytest.mark.parametrize(
    "text",
    [
        "# Title\n\n**Date:** private words\n\n---\n\nText.\n",
        "---\ntitle: Title\nupdated: private words\n---\n\nText.\n",
        "---\ntitle: [private words\n---\n\nText.\n",
    ],
)
def test_the_problem_does_not_repeat_the_page(vault: Path, text: str) -> None:
    write_pages(vault, {"concepts/solid.md": text})
    with pytest.raises(SyncError) as failed:
        read_vault(vault)
    assert "private" not in str(failed.value)


def test_a_page_that_is_not_utf_8_is_named(vault: Path) -> None:
    (vault / "concepts/solid.md").write_bytes(b"# Caf\xe9\n\nText.\n")
    with pytest.raises(SyncError, match=r"concepts/solid.*UTF-8"):
        read_vault(vault)


def test_the_commit_must_describe_the_pages(vault: Path) -> None:
    assert read_commit(vault) == git(vault, "rev-parse", "HEAD")
    write_pages(vault, {"concepts/draft.md": "# Draft\n\nNot committed.\n"})
    with pytest.raises(SyncError, match="not committed"):
        read_commit(vault)
    write_pages(vault, {".gitignore": "draft.md\n"})
    commit(vault)
    with pytest.raises(SyncError, match="not committed"):
        read_commit(vault)


def test_a_folder_that_is_not_a_vault_is_refused(tmp_path: Path) -> None:
    with pytest.raises(SyncError, match="git"):
        read_commit(tmp_path)
    with pytest.raises(SyncError, match="Covers"):
        read_vault(tmp_path)
