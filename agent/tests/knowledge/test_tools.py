"""The Agent's two tools, as the model calls them."""

import asyncio
from pathlib import Path

from google.adk.tools import FunctionTool

from app.knowledge.search import Knowledge
from app.knowledge.tools import NOTHING_FOUND, create_tools
from tests.knowledge.search_file import PAGES, QUERY, write


class FakeEmbeddings:
    def __init__(self) -> None:
        self.queries: list[str] = []

    def embed_query(self, query: str) -> list[float]:
        self.queries.append(query)
        return QUERY


def call(tmp_path: Path, pages: dict, name: str, **arguments: str | list[str]) -> dict:
    knowledge = Knowledge(write(tmp_path / "file.sqlite", pages))
    tools = {tool.__name__: tool for tool in create_tools(knowledge, FakeEmbeddings())}
    return asyncio.run(tools[name](**arguments))


def test_search_answers_with_plain_data(tmp_path: Path) -> None:
    answer = call(tmp_path, PAGES, "search_knowledge", query="kafka", technologies_or_companies=[])
    assert list(answer) == ["pages"]
    assert answer["pages"][0] == {
        "id": "site/skills/kafka",
        "title": "Kafka",
        "text": "Used for events.",
        "related": [{"id": "wiki/queues", "title": "Queues"}],
        "distance": answer["pages"][0]["distance"],
        "keywords": ["kafka"],
    }


def test_search_says_when_nothing_relevant_is_found(tmp_path: Path) -> None:
    far = {"experiences/covers": PAGES["experiences/covers"]}
    answer = call(tmp_path, far, "search_knowledge", query="weather", technologies_or_companies=[])
    assert answer == {"pages": [], "message": NOTHING_FOUND}


def test_an_unknown_technology_finds_nothing_and_costs_no_embedding(tmp_path: Path) -> None:
    embeddings = FakeEmbeddings()
    [search, _] = create_tools(Knowledge(write(tmp_path / "file.sqlite", PAGES)), embeddings)
    answer = asyncio.run(search("streams", technologies_or_companies=["Angular", "AngularJS"]))
    assert answer == {
        "pages": [],
        "message": NOTHING_FOUND,
        "not_in_knowledge": ["Angular", "AngularJS"],
    }
    assert embeddings.queries == []


def test_search_names_what_is_unknown_beside_what_is_found(tmp_path: Path) -> None:
    names = ["Kafka", "Angular"]
    answer = call(
        tmp_path, PAGES, "search_knowledge", query="kafka", technologies_or_companies=names
    )
    assert {page["id"] for page in answer["pages"]} == {"site/skills/kafka", "wiki/queues"}
    assert answer["not_in_knowledge"] == ["Angular"]


def test_a_page_is_read_by_its_id(tmp_path: Path) -> None:
    page = call(tmp_path, PAGES, "read_page", id="wiki/queues")
    assert page["text"] == "Intro.\n\nMessages wait in Kafka."


def test_an_unknown_page_is_told_to_the_model(tmp_path: Path) -> None:
    assert call(tmp_path, PAGES, "read_page", id="gone") == {"message": "no page has this id"}


def test_the_model_is_told_what_each_tool_does(tmp_path: Path) -> None:
    knowledge = Knowledge(write(tmp_path / "file.sqlite", PAGES))
    for tool in create_tools(knowledge, FakeEmbeddings()):
        declaration = FunctionTool(tool)._get_declaration()
        assert declaration is not None
        assert declaration.name in {"search_knowledge", "read_page"}
        assert declaration.description
