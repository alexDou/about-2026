"""A Knowledge file for the search tests, with vectors made by hand."""

import math
from pathlib import Path

import sqlite_vec

from app.knowledge.search import MAX_DISTANCE
from app.knowledge.sync.knowledge_file import hash_of, write_file
from app.knowledge.sync.page import Page


def vector(distance: float) -> list[float]:
    """A vector at this cosine distance from `QUERY`."""
    cosine = 1 - distance
    return [cosine, math.sqrt(1 - cosine**2), *[0.0] * 766]


QUERY = vector(0)
NEAR, FAR = MAX_DISTANCE - 0.1, MAX_DISTANCE + 0.1

# Title, chunks with their distance, related pages.
PAGES = {
    "experiences/covers": ("A Cover", [("Alex buys {when} it fits.", 0.9)], []),
    "site/skills/kafka": ("Kafka", [("Used for events.", FAR)], ["wiki/queues"]),
    "wiki/queues": ("Queues", [("Intro.", FAR), ("Messages wait in Kafka.", NEAR)], []),
    "wiki/streams": ("Streams", [("Data keeps moving.", NEAR - 0.1)], []),
    "wiki/bread": ("Bread", [("Sourdough, vitamin C and the world.", 0.8)], []),
}


def write(path: Path, contents: dict) -> Path:
    pages, chunks = [], {}
    for page_id, (title, parts, related) in contents.items():
        text = "\n\n".join(text for text, _ in parts)
        page = Page(id=page_id, title=title, text=text, language="en", related=frozenset(related))
        pages.append(page)
        chunks[hash_of(page)] = [
            (text, sqlite_vec.serialize_float32(vector(distance))) for text, distance in parts
        ]
    write_file(path, "abc", pages, chunks)
    return path
