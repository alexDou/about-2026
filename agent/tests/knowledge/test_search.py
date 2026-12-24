"""Search over a Knowledge file, with vectors made by hand."""

import sqlite3
import unicodedata
from contextlib import closing
from pathlib import Path

import pytest

from app.knowledge.search import Knowledge
from tests.knowledge.search_file import FAR, NEAR, PAGES, QUERY, write


@pytest.fixture
def knowledge(tmp_path: Path) -> Knowledge:
    return Knowledge(write(tmp_path / "file.sqlite", PAGES))


def ids(knowledge: Knowledge, query: str) -> list[str]:
    return [result.id for result in knowledge.search(query, QUERY)]


def test_pages_found_both_ways_come_first_and_only_once(knowledge: Knowledge) -> None:
    assert ids(knowledge, "Does Alex use Kafka?") == [
        "site/skills/kafka",
        "wiki/queues",
        "wiki/streams",
    ]


def test_a_result_carries_its_evidence_its_best_part_and_its_related_titles(
    knowledge: Knowledge,
) -> None:
    results = {result.id: result for result in knowledge.search("kafka", QUERY)}
    queues = results["wiki/queues"]
    assert (queues.title, queues.text) == ("Queues", "Messages wait in Kafka.")
    assert queues.distance == pytest.approx(NEAR, abs=0.001)
    assert queues.keywords == ["kafka"]
    assert results["wiki/streams"].keywords == []
    [related] = results["site/skills/kafka"].related
    assert (related.id, related.title) == ("wiki/queues", "Queues")


@pytest.mark.parametrize("query", ["What is sourdough?", "sourdough bread", "¿Conoce Alex Bread?"])
def test_a_distant_page_counts_when_it_has_every_keyword(knowledge: Knowledge, query: str) -> None:
    assert "wiki/bread" in ids(knowledge, query)


@pytest.mark.parametrize("query", ["Who won the bread cup?", "C++", "Why doesn't it?"])
def test_a_distant_page_with_only_some_keywords_does_not_count(
    knowledge: Knowledge, query: str
) -> None:
    assert "wiki/bread" not in ids(knowledge, query)


def test_a_keyword_is_found_however_its_accents_are_written(tmp_path: Path) -> None:
    pages = {"experiences/a": ("Café", [("Coffee.", FAR)], [])}
    knowledge = Knowledge(write(tmp_path / "accents.sqlite", pages))
    [result] = knowledge.search(unicodedata.normalize("NFD", "café"), QUERY)
    assert result.keywords == ["café"]


NAMED = {
    "experiences/a": ("A Cover", [("I moved a shop to Kafka.", FAR)], []),
    "site/roles/1": ("Developer", [("Technologies: Kafka, Redis", FAR)], []),
    "wiki/svelte": ("Svelte", [("Close to Angular, says nobody. Kafka too.", FAR)], []),
    "wiki/vue": ("Vue.js", [("A frontend framework.", FAR)], []),
    "wiki/react": ("Frameworks", [("React is the default.", NEAR)], []),
    "wiki/near": ("Frontend", [("Go and see: frameworks, reactive JavaScript.", 0.05)], []),
}


@pytest.mark.parametrize(
    ("names", "found"),
    [
        (["React"], ["wiki/react"]),
        (["react"], ["wiki/react"]),
        (["Vue", "VueJS"], ["wiki/vue"]),
        # In no page at all, however near the others are.
        (["Oracle"], []),
        (["Java"], []),
        (["C++"], []),
        # The site and the Covers are about Alex, so a mention is enough there.
        (["Kafka"], ["experiences/a", "site/roles/1"]),
        # Only mentioned in passing, in a distant note.
        (["Angular"], []),
        # A short name counts in its own spelling only.
        (["GO"], []),
    ],
)
def test_a_named_technology_or_company_must_be_in_the_page(
    tmp_path: Path, names: list[str], found: list[str]
) -> None:
    knowledge = Knowledge(write(tmp_path / "named.sqlite", NAMED))
    results = knowledge.search("frontend framework", QUERY, names)
    assert [result.id for result in results] == found


@pytest.mark.parametrize("names", [[], [""], [" "]])
def test_without_a_name_every_page_can_be_found(tmp_path: Path, names: list[str]) -> None:
    knowledge = Knowledge(write(tmp_path / "named.sqlite", NAMED))
    found = {result.id for result in knowledge.search("frontend framework", QUERY, names)}
    assert found == {"wiki/near", "wiki/react", "wiki/vue"}


def test_tells_which_names_are_in_no_page(tmp_path: Path) -> None:
    knowledge = Knowledge(write(tmp_path / "named.sqlite", NAMED))
    assert knowledge.missing_names(["React", "Oracle", "", "C++"]) == ["Oracle", "C++"]


def test_nothing_is_found_when_all_evidence_is_weak(tmp_path: Path) -> None:
    far = {"experiences/covers": PAGES["experiences/covers"], "wiki/bread": PAGES["wiki/bread"]}
    knowledge = Knowledge(write(tmp_path / "far.sqlite", far))
    assert knowledge.search("How is the weather in the world?", QUERY) == []


def test_a_name_of_several_parts_is_one_keyword(tmp_path: Path) -> None:
    pages = {
        "experiences/covers": ("Next.js", [("Built with it.", FAR)], []),
        "wiki/other": ("Next steps", [("Plain js.", FAR)], []),
    }
    knowledge = Knowledge(write(tmp_path / "names.sqlite", pages))
    [result] = knowledge.search("Does Alex use Next.js?", QUERY)
    assert (result.id, result.keywords) == ("experiences/covers", ["next.js"])


def test_common_words_are_no_keywords(knowledge: Knowledge) -> None:
    assert all(result.keywords == [] for result in knowledge.search("What is the in it?", QUERY))


@pytest.mark.parametrize("query", ["", "?!", 'kafka" OR title:*', "NEAR(a b)", "a" * 5000])
def test_any_text_is_a_query(knowledge: Knowledge, query: str) -> None:
    assert knowledge.search(query, QUERY)


def test_returns_at_most_five_pages_in_the_same_order_every_time(tmp_path: Path) -> None:
    same = {f"wiki/{n}": (f"Page {n}", [("Kafka.", NEAR)], []) for n in range(8)}
    path = write(tmp_path / "same.sqlite", {"experiences/a": ("A", [("B.", 0.9)], []), **same})
    first = ids(Knowledge(path), "kafka")
    assert len(first) == 5
    assert all(ids(Knowledge(path), "kafka") == first for _ in range(3))


def test_reads_a_whole_page(knowledge: Knowledge) -> None:
    page = knowledge.read_page("wiki/queues")
    assert page is not None
    assert (page.title, page.text) == ("Queues", "Intro.\n\nMessages wait in Kafka.")
    assert knowledge.read_page("wiki/gone") is None


def test_the_file_is_only_read(tmp_path: Path) -> None:
    path = write(tmp_path / "file.sqlite", PAGES)
    path.chmod(0o400)
    before = path.read_bytes()
    knowledge = Knowledge(path)
    knowledge.search("kafka", QUERY)
    knowledge.read_page("wiki/queues")
    assert path.read_bytes() == before
    with closing(knowledge.open()) as db, pytest.raises(sqlite3.OperationalError):
        db.execute("DELETE FROM pages")
