"""The search evaluation: its questions, and how it scores."""

from pathlib import Path

import pytest

from app.knowledge.evaluation import QUESTIONS, Kind, Question, evaluate, read_questions
from app.knowledge.search import Knowledge
from tests.knowledge.search_file import FAR, NEAR, QUERY, write


def test_the_set_covers_every_kind() -> None:
    questions = read_questions(QUESTIONS)
    assert 30 <= len(questions) <= 50
    assert {question.kind for question in questions} == set(Kind)
    assert all(bool(question.pages) == (question.kind != Kind.NONE) for question in questions)
    assert len({question.question for question in questions}) == len(questions)


def test_every_named_technology_is_part_of_what_is_asked() -> None:
    named = [question for question in read_questions(QUESTIONS) if question.names]
    assert {"Angular"} <= {name for question in named for name in question.names}
    assert any(question.pages for question in named)


def test_compares_the_three_ways_and_counts_what_the_tool_would_answer(tmp_path: Path) -> None:
    pages = {
        "experiences/a": ("Rust", [("Fast.", FAR)], []),
        "wiki/near": ("Go", [("Simple.", NEAR)], []),
        **{f"wiki/{n}": (f"Page {n}", [("Filler.", NEAR - 0.1)], []) for n in range(5)},
    }
    questions = [
        Question(kind=Kind.NAME, question="Rust", names=["Rust"], pages=["experiences/a"]),
        Question(kind=Kind.NAME, question="quick", names=[], pages=["wiki/near"]),
        Question(kind=Kind.NONE, question="cobol", names=[], pages=[]),
    ]
    vectors = {question.question: QUERY for question in questions}
    knowledge = Knowledge(write(tmp_path / "file.sqlite", pages))
    report = evaluate(knowledge, questions, vectors.__getitem__)
    assert report.answered == 2
    ways = (report.keywords, report.vectors, report.merged)
    assert [way.found for way in ways] == [1, 0, 1]
    # "Rust" comes first by keyword; both pages come behind the five fillers by vector.
    assert report.keywords.mean_reciprocal_rank == pytest.approx(1 / 2)
    assert report.vectors.mean_reciprocal_rank == pytest.approx((1 / 7 + 1 / 6) / 2)
    assert report.tool.found == 1
    assert report.missed == ["quick"]
    assert report.wrongly_found == ["cobol"]
    assert not report.passes


@pytest.mark.parametrize("text", ["[]", '[{"kind": "name", "question": "", "pages": []}]'])
def test_a_broken_set_is_refused(tmp_path: Path, text: str) -> None:
    path = tmp_path / "set.json"
    path.write_text(text)
    with pytest.raises(ValueError, match="validation"):
        read_questions(path)
