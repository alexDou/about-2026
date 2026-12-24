"""Turning the Panel content into pages."""

from pathlib import Path

import pytest

from app.knowledge.sync.errors import SyncError
from app.knowledge.sync.site import DEFAULT_SITE, read_site
from tests.knowledge.sync.fixture_sources import ABOUT, create_site, write_messages


@pytest.fixture
def site(tmp_path: Path) -> Path:
    return create_site(tmp_path / "en")


def texts(site: Path) -> dict[str, str]:
    return {page.id: page.text for page in read_site(site)}


def test_a_role_lists_its_parts_in_order(site: Path) -> None:
    assert texts(site)["site/roles/2"] == "\n\n".join(
        [
            "Bets GmbH, 2019 - 2022, Germany",
            "I joined during a rewrite.",
            "Frontend. We built it.",
            "Ninth thing.",
            "Tenth thing.",
            "Technologies: React",
        ]
    )


def test_the_other_panels_become_pages(site: Path) -> None:
    pages = texts(site)
    assert pages["site/skills/kafka"] == "Used for events."
    assert pages["site/takeovers/mentoring"] == "I teach.\n\nBenefits: Faster teams."
    assert pages["site/takeovers/refactoring"] == "I clean up code."
    assert pages["site/certificates"] == "- Python (TestDome)"
    assert pages["site/hobbies"] == "Sport: I run."


@pytest.mark.parametrize("label", ["Result.", "Results.", "Results:", "Outcome.", "Achievements:"])
def test_achievements_and_commercial_results_are_left_out(site: Path, label: str) -> None:
    write_messages(site, "about", ABOUT | {"about.role.1.highlight.3": f"{label} Ten awards."})
    everything = " ".join(texts(site).values())
    for left_out in ("million", "Loved by", "Top 10%", "Ten awards"):
        assert left_out not in everything


@pytest.mark.parametrize(
    "text",
    ["Revenue grew to €1 million.", "Sales rose by 40%.", "It earned $20k.", "Made 3 million EUR."],
)
def test_a_figure_without_a_result_label_stops_the_sync(site: Path, text: str) -> None:
    write_messages(site, "about", ABOUT | {"about.role.1.highlight.3": text})
    with pytest.raises(SyncError, match=r"about\.role\.1\.highlight\.3"):
        read_site(site)


def test_missing_content_is_named(site: Path) -> None:
    rest = {key: text for key, text in ABOUT.items() if key != "about.headline"}
    write_messages(site, "about", rest)
    with pytest.raises(SyncError, match=r"about\.headline"):
        read_site(site)


def test_the_sites_own_content_can_be_read() -> None:
    pages = texts(DEFAULT_SITE)
    assert {"site/profile", "site/roles/1", "site/certificates"} <= pages.keys()
    assert "Results." not in " ".join(pages.values())
