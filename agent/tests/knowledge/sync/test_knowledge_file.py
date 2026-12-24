"""Writing a Knowledge file and reading back what the next one can keep."""

from pathlib import Path

import sqlite_vec

from app.knowledge.sync.knowledge_file import hash_of, read_content, read_live, write_file
from app.knowledge.sync.page import Page
from app.knowledge.validator import validate_knowledge

VECTORS = [sqlite_vec.serialize_float32([float(n), *[1.0] * 767]) for n in (1, 2)]
CHUNKS = [("First part.", VECTORS[0]), ("Second part.", VECTORS[1])]


def page(page_id: str, **fields: object) -> Page:
    return Page(id=page_id, title="Kafka", text="First part. Second part.", language="en", **fields)


def test_pages_with_the_same_text_each_get_their_chunks_and_share_them_later(
    tmp_path: Path,
) -> None:
    pages = [page("experiences/one"), page("concepts/two")]
    path = tmp_path / "file.sqlite"
    write_file(path, "abc", pages, {hash_of(pages[0]): CHUNKS})
    validate_knowledge(path)
    assert read_live(path).chunks == {hash_of(pages[0]): CHUNKS}
    [_, _, _, chunks, _] = read_content(path)
    assert len(chunks) == 4


def test_only_what_the_agent_can_read_makes_two_files_differ(tmp_path: Path) -> None:
    def content(name: str, commit: str, **fields: object) -> list:
        only = page("experiences/one", **fields)
        write_file(tmp_path / name, commit, [only], {hash_of(only): CHUNKS})
        return read_content(tmp_path / name)

    first = content("a", "abc")
    assert content("b", "another commit") == first
    assert content("c", "abc", tags=frozenset({"messaging"})) != first
