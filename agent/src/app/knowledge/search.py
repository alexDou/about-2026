"""Finds pages in the Knowledge file by meaning and by keyword (ADR 0007)."""

import re
import sqlite3
import unicodedata
from collections import defaultdict
from collections.abc import Sequence
from contextlib import closing
from pathlib import Path
from typing import Final, NamedTuple

import sqlite_vec
from pydantic import BaseModel

from app.knowledge.common_words import COMMON_WORDS
from app.knowledge.schema import open_knowledge

MAX_RESULTS: Final = 5

# Set by the evaluation (portfolio-j65s): the nearest page of an everyday question without an
# answer is at 0.380, and nearly every right page is nearer than this.
MAX_DISTANCE: Final = 0.37

# How many pages of each ranking are merged, and the usual constant of Reciprocal Rank Fusion.
_MERGED_PAGES: Final = 20
_RRF_CONSTANT: Final = 60

_MAX_KEYWORDS: Final = 32
_SHORT_NAME: Final = 3

# The Panel content and the Covers. The other pages are notes, which also name things in passing.
_ABOUT_THE_OWNER: Final = ("site/", "experiences/")

# Letters and digits only, so nothing in a query is read as FTS5's own syntax. A name such as
# "Next.js" or "fast-crew" stays one keyword, which FTS5 matches as a phrase.
_WORD: Final = re.compile(r"[^\W_]+(?:[.-][^\W_]+)*")


class RelatedPage(BaseModel):
    id: str
    title: str


class SearchResult(BaseModel):
    id: str
    title: str
    text: str
    """The page's part that is nearest to the query; the whole page when it is short."""
    related: list[RelatedPage]
    distance: float
    """Between 0 (the same meaning) and 2."""
    keywords: list[str]
    """The query's words found in the page. Empty when none was."""


class KnowledgePage(BaseModel):
    id: str
    title: str
    text: str
    source: str | None
    updated: str | None
    related: list[RelatedPage]


class CorePart(NamedTuple):
    title: str
    text: str


class _Part(NamedTuple):
    """A page's chunk that is nearest to the query."""

    distance: float
    text: str


class _NamedPages(NamedTuple):
    """The pages that contain a name."""

    by_title: set[str]
    anywhere: set[str]


class Rankings(BaseModel):
    """Page ids, the best first."""

    vectors: list[str]
    keywords: list[str]


class Knowledge:
    """A validated Knowledge file. Every call opens it read-only, so threads can share this."""

    def __init__(self, path: Path) -> None:
        self._path = path

    def open(self) -> sqlite3.Connection:
        return open_knowledge(self._path)

    def core(self) -> list[CorePart]:
        """What is always in the prompt, the answer policy first."""
        with closing(self.open()) as db:
            rows = db.execute("SELECT title, text FROM core ORDER BY position")
            return [CorePart(title, text) for title, text in rows]

    def rankings(self, query: str, vector: Sequence[float]) -> Rankings:
        with closing(self.open()) as db:
            return _rankings(db, _keywords(query), _nearest_parts(db, vector))

    def missing_names(self, names: Sequence[str]) -> list[str]:
        """The names that are in no page at all."""
        with closing(self.open()) as db:
            return [name for name, pages in _pages_naming(db, names).items() if not pages.anywhere]

    def search(
        self, query: str, vector: Sequence[float], names: Sequence[str] = ()
    ) -> list[SearchResult]:
        """The best pages for a query and its vector; none when all evidence is weak.

        With names (a technology, a company), only pages that contain one of them count: a page
        about something similar is as near in meaning as a right one.

        The same query, vector and file always give the same order.
        """
        words = _keywords(query)
        with closing(self.open()) as db:
            parts = _nearest_parts(db, vector)
            rankings = _rankings(db, words, parts)
            named = _pages_naming(db, names).values()
            matches = {word: set(_pages_with(db, [word])) for word in words}

            def is_relevant(page_id: str) -> bool:
                is_near = parts[page_id].distance <= MAX_DISTANCE
                if named:
                    counts = is_near or page_id.startswith(_ABOUT_THE_OWNER)
                    return any(
                        page_id in pages.by_title or (counts and page_id in pages.anywhere)
                        for pages in named
                    )
                has_every_word = bool(words) and all(page_id in matches[word] for word in words)
                return is_near or has_every_word

            ranking = merge(rankings.vectors, rankings.keywords)
            found = [page_id for page_id in ranking if is_relevant(page_id)]
            return [
                SearchResult(
                    id=page_id,
                    title=_title(db, page_id),
                    text=parts[page_id].text,
                    related=_related(db, page_id),
                    distance=round(parts[page_id].distance, 3),
                    keywords=[word for word in words if page_id in matches[word]],
                )
                for page_id in found[:MAX_RESULTS]
            ]

    def read_page(self, page_id: str) -> KnowledgePage | None:
        with closing(self.open()) as db:
            row = db.execute(
                "SELECT id, title, text, source, updated FROM pages WHERE id = ?", (page_id,)
            ).fetchone()
            if row is None:
                return None
            names = ("id", "title", "text", "source", "updated")
            return KnowledgePage(
                **dict(zip(names, row, strict=True)), related=_related(db, page_id)
            )


def merge(*rankings: Sequence[str]) -> list[str]:
    """Reciprocal Rank Fusion; an equal score goes by the page's id."""
    scores: dict[str, float] = defaultdict(float)
    for ranking in rankings:
        for rank, page_id in enumerate(ranking[:_MERGED_PAGES], start=1):
            scores[page_id] += 1 / (_RRF_CONSTANT + rank)
    return sorted(scores, key=lambda page_id: (-scores[page_id], page_id))


def _keywords(query: str) -> list[str]:
    # One letter says too little: "C++" would match every "C".
    words = dict.fromkeys(_WORD.findall(unicodedata.normalize("NFC", query).lower()))
    return [word for word in words if len(word) > 1 and word not in COMMON_WORDS][:_MAX_KEYWORDS]


def _nearest_parts(db: sqlite3.Connection, vector: Sequence[float]) -> dict[str, _Part]:
    """Every page's nearest chunk, the nearest page first."""
    rows = db.execute(
        # With min(), SQLite takes `text` from the row that has the minimum.
        "SELECT page_id, min(vec_distance_cosine(embedding, ?)) AS distance, text "
        "FROM chunk_vectors JOIN chunks ON chunks.id = chunk_id "
        "GROUP BY page_id ORDER BY distance, page_id",
        (sqlite_vec.serialize_float32(list(vector)),),
    )
    return {page_id: _Part(distance, text) for page_id, distance, text in rows}


def _rankings(db: sqlite3.Connection, words: list[str], parts: dict[str, _Part]) -> Rankings:
    return Rankings(vectors=list(parts), keywords=_pages_with(db, words))


def _pages_with(db: sqlite3.Connection, words: list[str]) -> list[str]:
    """The pages that contain any of the words, each ranked by its best chunk."""
    if not words:
        return []
    rows = db.execute(
        "SELECT page_id FROM chunks_fts JOIN chunks ON chunks.id = chunks_fts.rowid "
        "WHERE chunks_fts MATCH ? ORDER BY bm25(chunks_fts), page_id",
        (" OR ".join(f'"{word}"' for word in words),),
    )
    return list(dict.fromkeys(page_id for (page_id,) in rows))


def _pages_naming(db: sqlite3.Connection, names: Sequence[str]) -> dict[str, _NamedPages]:
    # Not by FTS5, which reads "C++" as "C".
    pages = db.execute("SELECT id, title, text FROM pages").fetchall()
    found = {}
    for name in names[:_MAX_KEYWORDS]:
        if not name.strip():
            continue
        # "Go" and "go" are different words; a longer name may be written either way.
        flags = re.IGNORECASE if len(name) > _SHORT_NAME else 0
        pattern = re.compile(rf"(?<!\w){re.escape(name.strip())}(?![\w+#])", flags)
        by_title = {page_id for page_id, title, _ in pages if pattern.search(title)}
        in_text = {page_id for page_id, _, text in pages if pattern.search(text)}
        found[name] = _NamedPages(by_title, by_title | in_text)
    return found


def _title(db: sqlite3.Connection, page_id: str) -> str:
    [title] = db.execute("SELECT title FROM pages WHERE id = ?", (page_id,)).fetchone()
    return title


def _related(db: sqlite3.Connection, page_id: str) -> list[RelatedPage]:
    rows = db.execute(
        "SELECT id, title FROM related_pages JOIN pages ON pages.id = related_id "
        "WHERE page_id = ? ORDER BY id",
        (page_id,),
    )
    return [RelatedPage(id=related_id, title=title) for related_id, title in rows]
