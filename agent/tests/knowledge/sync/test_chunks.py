"""How a page is cut into chunks."""

import pytest

from app.knowledge.sync.chunks import split_page


def test_a_page_up_to_4_kb_is_one_chunk() -> None:
    page = "## One\n\n" + "a" * 2000 + "\n\n## Two\n\n" + "b" * 2000
    assert split_page(page) == [page]


def test_a_long_page_is_cut_at_headings_and_short_neighbours_stay_together() -> None:
    parts = ["## One\n\nShort.\n\n## Two\n\n" + "b" * 3000, "## Three\n\n" + "c" * 3000]
    assert split_page("\n\n".join(parts)) == parts


def test_a_long_section_is_cut_at_its_own_headings_and_keeps_its_name() -> None:
    parts = ["## Two\n\n### Deep\n\n" + "a" * 3000, "### Deeper\n\n" + "b" * 3000]
    assert split_page("\n\n".join(parts)) == parts


def test_a_long_first_paragraph_is_cut_from_the_next_heading() -> None:
    parts = ["a" * 4090, "## One\n\n" + "b" * 4000]
    assert split_page("\n\n".join(parts)) == parts


@pytest.mark.parametrize(
    "code",
    [
        "```sh\n# a comment\n```",
        "````md\n```\n# a comment\n````",
        "```sh\n~~~\n# a comment\n```",
        "```on one line```",
    ],
)
def test_code_is_never_cut_and_does_not_hide_later_headings(code: str) -> None:
    parts = ["## One\n\n" + "a" * 3000 + f"\n\n{code}", "# Two\n\n" + "b" * 3000]
    assert split_page("\n\n".join(parts)) == parts
