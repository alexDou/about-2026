"""The Agent's two read-only tools over its Knowledge. The model reads their docstrings."""

import asyncio
from collections.abc import Awaitable, Callable
from typing import Any, Final, Protocol

from app.knowledge.search import Knowledge

NOTHING_FOUND: Final = (
    "Nothing relevant found. Say that you don't have this information; "
    "don't answer with something similar."
)

type Tool = Callable[..., Awaitable[dict[str, Any]]]


class QueryEmbeddings(Protocol):
    def embed_query(self, query: str) -> list[float]:
        """Raises `EmbeddingError`."""


def create_tools(knowledge: Knowledge, embeddings: QueryEmbeddings) -> list[Tool]:
    async def search_knowledge(query: str, technologies_or_companies: list[str]) -> dict[str, Any]:
        """Searches what is known about Alex: his work, skills, approach and hobbies,
        and what he wrote down on technology, health and nutrition.

        Finds pages by meaning and by keyword, in any language. Each page comes with the titles of
        its related pages and with its evidence: `distance` (the smaller, the closer in meaning)
        and `keywords` (the words of the query found in the page).

        `not_in_knowledge` lists names that are in no page: tell the Visitor that you have no
        information about them, and don't answer with something similar instead.

        Args:
            query: What to look for: a question, a topic or a name.
            technologies_or_companies: Every technology, programming language, product, project or
                company that the question names, in its English spelling and its other usual ones:
                ["Kubernetes", "K8s"], ["Go", "Golang"]. Only pages that contain one of them are
                returned. An empty list when the question names none: general terms such as
                "microservices", "testing" or "database", people and places don't belong here.
        """

        def search() -> dict[str, Any]:
            missing = knowledge.missing_names(technologies_or_companies)
            unknown = {"not_in_knowledge": missing} if missing else {}
            if missing and set(missing) == {name for name in technologies_or_companies if name}:
                return {"pages": [], "message": NOTHING_FOUND} | unknown
            vector = embeddings.embed_query(query)
            results = knowledge.search(query, vector, technologies_or_companies)
            if not results:
                return {"pages": [], "message": NOTHING_FOUND} | unknown
            return {"pages": [result.model_dump() for result in results]} | unknown

        return await asyncio.to_thread(search)

    async def read_page(id: str) -> dict[str, Any]:
        """Reads a whole page.

        Args:
            id: The page's id, from a search result or its related pages.
        """
        page = await asyncio.to_thread(knowledge.read_page, id)
        return page.model_dump() if page else {"message": "no page has this id"}

    return [search_knowledge, read_page]
