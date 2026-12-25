"""What Model Armor sees of a message and its answer, and what follows from its verdict."""

import json

import pytest

from tests.chat.chat_client import Chat, shown
from tests.chat.mock_model import PAUSE, SEARCH, calls, replies, writes_slowly


def test_a_harmless_message_and_its_answer_are_checked(chat: Chat) -> None:
    chat.model.will(calls(SEARCH), replies("He knows Kafka."))
    events = chat.send("Does Alex know Kafka?")
    assert shown(events) == "He knows Kafka."
    # Nothing else is sent: no prompt, no page, no reply form.
    assert chat.checks.messages == ["Does Alex know Kafka?"]
    assert chat.checks.answers == ["He knows Kafka."]


def test_only_the_latest_message_is_checked(chat: Chat) -> None:
    chat.model.will(replies("One."), replies("Two."))
    chat.send("First")
    chat.send("Second")
    assert chat.checks.messages == ["First", "Second"]


def test_a_blocked_message_never_reaches_the_model(
    chat: Chat, capsys: pytest.CaptureFixture[str]
) -> None:
    [withdrawn, (name, done)] = chat.send("My card is 4111")
    assert withdrawn == ("withdrawn", {})
    assert (name, done["conversation"], done["contact"]) == ("done", "open", False)
    assert chat.model.requests == []
    state = chat.read_state()
    assert (state.messages, state.unrelated, state.turns) == (1, 0, [])
    record = json.loads(capsys.readouterr().out)
    assert (record["question"], record["answer"]) == ("My card is 4111", "")
    assert record["blocked"] is True


def test_the_twentieth_message_fills_the_conversation_also_when_blocked(chat: Chat) -> None:
    for _ in range(19):
        assert chat.send("4111")[-1][1]["conversation"] == "open"
    assert chat.send("4111")[-1][1]["conversation"] == "full"


def test_a_blocked_answer_is_never_shown(chat: Chat) -> None:
    chat.model.will(replies("The number is 4111."))
    assert [name for name, _ in chat.send()] == ["withdrawn", "done"]
    assert chat.read_state().turns == []


def test_an_answer_blocked_halfway_is_withdrawn(
    chat: Chat, capsys: pytest.CaptureFixture[str]
) -> None:
    chat.model.will(writes_slowly("Alex pays by card. ", "It ", "is 4111. ", "More."))
    first, withdrawn, (name, done) = chat.send()
    assert first == ("delta", {"text": "Alex pays by card."})
    assert withdrawn == ("withdrawn", {})
    assert (name, done["conversation"], done["contact"]) == ("done", "open", False)
    state = chat.read_state()
    assert (state.messages, state.turns) == (1, [])
    record = json.loads(capsys.readouterr().out)
    assert (record["answer"], record["blocked"]) == ("Alex pays by card.", True)


def test_each_check_covers_the_whole_answer_so_far(chat: Chat) -> None:
    chat.model.will(writes_slowly("One. ", "Two", ". ", "Three"))
    assert shown(chat.send()) == "One. Two. Three"
    assert chat.checks.answers == ["One. Two", "One. Two. Three"]


def test_what_is_written_during_a_check_goes_into_the_next_one(chat: Chat) -> None:
    chat.checks.delay = 5 * PAUSE
    chat.model.will(writes_slowly("One. ", "Two. ", "Three. ", "Four."))
    assert shown(chat.send()) == "One. Two. Three. Four."
    assert chat.checks.answers == ["One. Two.", "One. Two. Three. Four."]
    assert chat.checks.most_at_once == 1


def test_an_address_or_a_number_is_not_the_end_of_a_sentence(chat: Chat) -> None:
    chat.model.will(writes_slowly("See https://a.dev/x", " for 3.5", " more", "."))
    assert chat.send()[0] == ("delta", {"text": "See https://a.dev/x for 3.5 more."})


def test_when_the_message_cannot_be_checked_no_answer_is_given(chat: Chat) -> None:
    chat.checks.fails_on = "Hello"
    response = chat.post("Hello")
    assert (response.status_code, response.json()) == (503, {"detail": "The Agent is unavailable"})
    assert chat.model.requests == []


def test_when_the_answer_cannot_be_checked_it_is_not_shown(chat: Chat) -> None:
    chat.checks.fails_on = "Kafka"
    chat.model.will(replies("He knows Kafka."))
    assert chat.send() == [("error", {})]
    assert chat.state is None


def test_when_checking_fails_halfway_the_shown_text_stays(chat: Chat) -> None:
    chat.checks.fails_on = "Rust"
    chat.model.will(writes_slowly("He knows Kafka. ", "And ", "Rust. ", "More."))
    assert chat.send() == [("delta", {"text": "He knows Kafka."}), ("error", {})]


def test_an_unrelated_prompt_counts_also_when_its_refusal_is_withdrawn(chat: Chat) -> None:
    chat.model.will(replies("No 4111 jokes.", "unrelated"))
    assert [name for name, _ in chat.send("A joke")] == ["withdrawn", "done"]
    assert chat.read_state().unrelated == 1


def test_an_answer_that_closes_the_conversation_needs_no_check(chat: Chat) -> None:
    chat.model.will(*[replies("No.", "unrelated")] * 3)
    for _ in range(3):
        events = chat.send("A joke")
    assert [name for name, _ in events] == ["done"]
    assert chat.checks.answers == ["No.", "No."]
