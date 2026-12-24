"""Measures how well search finds the right pages (Unit 7.3).

Run it when the Vault's pages or the search change: `src/evaluate_search.py`.
"""

from collections.abc import Callable
from enum import StrEnum
from pathlib import Path
from typing import Annotated, Final

from pydantic import BaseModel, Field, TypeAdapter

from app.knowledge.search import MAX_RESULTS, Knowledge, merge

QUESTIONS: Final = Path(__file__).parents[3] / "evaluation/search.json"
REQUIRED_SHARE: Final = 0.9


class Kind(StrEnum):
    NAME = "name"
    MEANING = "meaning"
    GERMAN = "german"
    SPANISH = "spanish"
    RUSSIAN = "russian"
    AMBIGUOUS = "ambiguous"
    NONE = "none"


class Question(BaseModel):
    kind: Kind
    question: Annotated[str, Field(min_length=1)]
    names: list[str]
    """What the Agent's model passes to the tool as `technologies_or_companies`."""
    pages: list[str]
    """Finding any one of them is right. Empty: search should find nothing."""


class Score(BaseModel):
    """How well one way of ranking does."""

    ranks: list[int | None] = []
    """Per question, the place of the first right page."""

    def add(self, ranking: list[str], pages: list[str]) -> None:
        places = (place for place, page_id in enumerate(ranking, start=1) if page_id in pages)
        self.ranks.append(next(places, None))

    @property
    def found(self) -> int:
        """Questions with a right page among the results the tool would return."""
        return sum(rank is not None and rank <= MAX_RESULTS for rank in self.ranks)

    @property
    def mean_reciprocal_rank(self) -> float:
        """1 when the right page always comes first."""
        return sum(1 / rank for rank in self.ranks if rank) / len(self.ranks)


class Report(BaseModel):
    keywords: Score = Score()
    vectors: Score = Score()
    merged: Score = Score()
    tool: Score = Score()
    """What the tool answers: merged, after the cut-off."""
    missed: list[str] = []
    unanswered: int = 0
    wrongly_found: list[str] = []
    """Questions without an answer for which the tool still returns pages."""

    @property
    def answered(self) -> int:
        """How many questions have a page to find."""
        return len(self.tool.ranks)

    @property
    def passes(self) -> bool:
        return self.tool.found >= REQUIRED_SHARE * self.answered and not self.wrongly_found


def read_questions(path: Path) -> list[Question]:
    questions = TypeAdapter(Annotated[list[Question], Field(min_length=1)])
    return questions.validate_json(path.read_bytes())


def evaluate(
    knowledge: Knowledge, questions: list[Question], embed: Callable[[str], list[float]]
) -> Report:
    report = Report()
    for question in questions:
        vector = embed(question.question)
        results = [
            result.id for result in knowledge.search(question.question, vector, question.names)
        ]
        if not question.pages:
            report.unanswered += 1
            if results:
                report.wrongly_found.append(question.question)
            continue
        rankings = knowledge.rankings(question.question, vector)
        report.keywords.add(rankings.keywords, question.pages)
        report.vectors.add(rankings.vectors, question.pages)
        report.merged.add(merge(rankings.vectors, rankings.keywords), question.pages)
        report.tool.add(results, question.pages)
        if report.tool.ranks[-1] is None:
            report.missed.append(question.question)
    return report
