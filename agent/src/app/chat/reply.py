"""The form the model answers in: what the answer rests on, then the answer. Only the answer's text
is shown."""

import unicodedata
from enum import StrEnum

from pydantic import BaseModel
from pydantic_core import from_json


class Evidence(StrEnum):
    """The answer policy (`knowledge/sync/policy.md`) tells the model what each one means."""

    DOCUMENTED = "documented"
    INFERRED = "inferred"
    GENERAL = "general"
    PROJECT = "project"
    MISSING = "missing"
    CONTACT = "contact"
    DECLINED = "declined"
    UNRELATED = "unrelated"
    SMALL_TALK = "small_talk"


class Reply(BaseModel):
    # In this order: the model quotes the pages before it judges them, and the text can be shown
    # only once it has said what it rests on. Naming the language keeps the answer in it: English
    # pages would otherwise pull a German question's answer into English.
    basis: str
    evidence: Evidence
    contact: bool
    language: str
    answer: str


def read_partial(text: str) -> Reply | None:
    """The reply as far as it is written; None while its answer has not begun."""
    try:
        return Reply.model_validate(from_json(text, allow_partial="trailing-strings"))
    except ValueError:
        return None


def is_complete(text: str) -> bool:
    try:
        Reply.model_validate_json(text)
    except ValueError:
        return False
    return True


def clean(answer: str) -> str:
    """Without control characters and outer blanks. A longer text never changes what was cleaned."""
    text = answer.replace("\t", " ")
    return "".join(c for c in text if c == "\n" or unicodedata.category(c) != "Cc").strip()
