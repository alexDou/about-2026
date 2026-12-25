"""The log record of each message, as it is written to standard output."""

import json
from datetime import UTC, datetime, timedelta

import pytest
from google.adk.models import LlmResponse

from tests.chat.chat_client import Chat
from tests.chat.mock_model import SEARCH, calls, replies, usage

FIELDS = {
    *("log", "time", "conversation_id", "question", "answer"),
    *("evidence", "pages", "blocked", "tokens"),
}


def records(capsys: pytest.CaptureFixture[str]) -> list[dict]:
    return [json.loads(line) for line in capsys.readouterr().out.splitlines()]


def test_a_message_leaves_one_record(chat: Chat, capsys: pytest.CaptureFixture[str]) -> None:
    chat.model.will(
        calls(SEARCH, ("read_page", {"id": "wiki/queues"}), usage_metadata=usage(5000, 20)),
        replies("He knows\nKafka.", usage_metadata=usage(6000, 80)),
    )
    chat.send("Does Alex know Kafka?")
    [record] = records(capsys)
    assert set(record) == FIELDS
    assert abs(datetime.now(UTC) - datetime.fromisoformat(record["time"])) < timedelta(minutes=1)
    assert record["log"] == "chat"
    assert record["conversation_id"] == chat.read_state().conversation_id
    assert record["question"] == "Does Alex know Kafka?"
    assert record["answer"] == "He knows\nKafka."
    assert record["evidence"] == "documented"
    # Each page once, in the order the model got them.
    assert record["pages"] == ["site/skills/kafka", "wiki/queues"]
    assert record["blocked"] is False
    assert record["tokens"] == {"input": 11000, "output": 100}


def test_an_answer_that_is_cut_short_still_counts_its_tokens(
    chat: Chat, capsys: pytest.CaptureFixture[str]
) -> None:
    pieces = replies("x" * 3000)
    for piece in pieces[:-1]:
        piece.usage_metadata = usage(5000, 700)
    chat.model.will(pieces)
    chat.send()
    [record] = records(capsys)
    assert record["tokens"] == {"input": 5000, "output": 700}


def test_a_failed_message_is_recorded_too(chat: Chat, capsys: pytest.CaptureFixture[str]) -> None:
    chat.model.will([ConnectionError("no")])
    chat.post("Hello")
    [record] = records(capsys)
    assert (record["question"], record["answer"], record["evidence"]) == ("Hello", "", None)
    assert record["tokens"] == {"input": 0, "output": 0}


def test_a_blocked_answer_is_marked(chat: Chat, capsys: pytest.CaptureFixture[str]) -> None:
    chat.model.will([LlmResponse(error_code="SAFETY")])
    chat.send()
    [record] = records(capsys)
    assert record["blocked"] is True


def test_a_refused_request_is_no_message(chat: Chat, capsys: pytest.CaptureFixture[str]) -> None:
    chat.state = "changed"
    chat.post("Hello")
    assert records(capsys) == []
