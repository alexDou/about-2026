"""An answer, from the Visitor's message to the events the Worker passes on."""

import pytest
from google.adk.models import LlmResponse

from app.chat.models import ANSWER_MAX_LENGTH
from tests.chat.chat_client import Chat, shown
from tests.chat.mock_model import SEARCH, Response, calls, replies, sent_texts, tool_results, writes


def test_an_answer_is_streamed_as_it_is_written(chat: Chat) -> None:
    chat.model.will(replies('Alex says: "Grüße 😀"\nHe buys when it fits.'))
    *deltas, (last, done) = chat.send()
    assert len(deltas) > 3
    assert {name for name, _ in deltas} == {"delta"}
    assert shown(deltas) == 'Alex says: "Grüße 😀"\nHe buys when it fits.'
    assert last == "done"
    assert (done["conversation"], done["contact"]) == ("open", False)


def test_what_the_answer_rests_on_is_written_first_and_never_shown(chat: Chat) -> None:
    chat.model.will(replies("He does."))
    assert "A page." not in str(chat.send())
    [request] = chat.model.requests
    fields = list(request.config.response_schema.model_fields)
    assert (fields[0], fields[-2:]) == ("basis", ["language", "answer"])


def test_earlier_turns_are_sent_with_the_next_message(chat: Chat) -> None:
    chat.model.will(replies("He does."), replies("Since 2019."))
    chat.send("Does Alex know Kafka?")
    chat.send("Since when?")
    assert sent_texts(chat.model.requests[1]) == [
        ("user", "Does Alex know Kafka?"),
        ("model", "He does."),
        ("user", "Since when?"),
    ]


def test_nothing_is_remembered_without_the_state(chat: Chat) -> None:
    chat.model.will(replies("One."), replies("Two."))
    chat.send("First")
    chat.state = None
    chat.send("Second")
    assert sent_texts(chat.model.requests[1]) == [("user", "Second")]


def test_the_model_can_look_things_up_before_it_answers(chat: Chat) -> None:
    chat.model.will(calls(SEARCH), replies("He knows Kafka."))
    assert shown(chat.send()) == "He knows Kafka."
    [result] = tool_results(chat.model.requests[1])
    assert "site/skills/kafka" in {page["id"] for page in result["pages"]}


def test_what_the_model_writes_beside_a_tool_call_is_not_shown(chat: Chat) -> None:
    aside = calls(SEARCH)
    aside[0].content.parts.append(writes("Let me look.")[0].content.parts[0])
    chat.model.will(aside, replies("He knows Kafka."))
    assert shown(chat.send()) == "He knows Kafka."


def test_an_answer_of_the_maximum_length_is_shown_whole(chat: Chat) -> None:
    chat.model.will(replies("x" * ANSWER_MAX_LENGTH))
    assert shown(chat.send()) == "x" * ANSWER_MAX_LENGTH


def test_a_longer_answer_is_cut_and_the_conversation_goes_on(chat: Chat) -> None:
    chat.model.will(replies("x" * (ANSWER_MAX_LENGTH + 1)))
    events = chat.send()
    assert shown(events) == "x" * (ANSWER_MAX_LENGTH - 1) + "…"
    assert events[-1][1]["conversation"] == "open"
    assert chat.read_state().turns[0].answer == shown(events)


def test_control_characters_never_reach_the_visitor_or_the_state(chat: Chat) -> None:
    chat.model.will(replies(" One\x00\x1b[31m\r\ntwo\t \n"))
    assert shown(chat.send()) == "One[31m\ntwo"
    assert chat.read_state().turns[0].answer == "One[31m\ntwo"


def test_a_model_that_cannot_be_reached_answers_503(chat: Chat) -> None:
    chat.model.will([ConnectionError("secret address")])
    response = chat.post("Hello")
    assert response.status_code == 503
    assert response.json() == {"detail": "The Agent is unavailable"}


def test_an_answer_that_breaks_off_ends_with_an_error(chat: Chat) -> None:
    chat.model.will([*replies("He knows Kafka.")[:-3], ConnectionError("secret address")])
    *deltas, last = chat.send()
    assert "He knows Kafka.".startswith(shown(deltas))
    assert shown(deltas)
    assert last == ("error", {})


def test_without_a_search_nothing_is_answered(chat: Chat) -> None:
    chat.embeddings.fails = True
    chat.model.will(calls(SEARCH), replies("He knows Kafka."))
    assert chat.send() == [("error", {})]


@pytest.mark.parametrize(
    "response",
    [
        writes(""),
        writes("He knows Kafka."),
        replies(""),
        replies("He knows Kafka.", evidence="certain"),
        [LlmResponse(error_code="MAX_TOKENS")],
    ],
)
def test_a_reply_without_a_usable_answer_is_an_error(chat: Chat, response: Response) -> None:
    chat.model.will(response)
    assert chat.send() == [("error", {})]


def test_a_reply_that_stops_halfway_is_an_error(chat: Chat) -> None:
    chat.model.will(
        writes(
            '{"basis": "", "evidence": "documented", "contact": false, ',
            '"language": "", "answer": "He kn',
        )
    )
    assert chat.send() == [("delta", {"text": "He kn"}), ("error", {})]


def test_an_answer_followed_by_a_tool_call_is_an_error(chat: Chat) -> None:
    chat.model.will([*replies("He knows Kafka.")[:-1], *calls(SEARCH)], replies("No."))
    assert chat.send()[-1] == ("error", {})


@pytest.mark.parametrize(
    "code", ["SAFETY", "PROHIBITED_CONTENT", "BLOCKLIST", "SPII", "RECITATION"]
)
def test_what_gemini_blocks_is_withdrawn_and_counts_as_a_message(chat: Chat, code: str) -> None:
    chat.model.will([*replies("He kn")[:-1], LlmResponse(error_code=code)])
    *_, withdrawn, (name, done) = chat.send()
    assert withdrawn == ("withdrawn", {})
    assert (name, done["conversation"], done["contact"]) == ("done", "open", False)
    state = chat.read_state()
    assert (state.messages, state.turns) == (1, [])


@pytest.mark.parametrize("evidence", ["missing", "project", "contact"])
def test_what_only_alex_can_answer_always_links_to_contact(chat: Chat, evidence: str) -> None:
    chat.model.will(replies("Ask Alex.", evidence, contact=False))
    assert chat.send()[-1][1]["contact"] is True


def test_the_model_can_link_to_contact_beside_any_answer(chat: Chat) -> None:
    chat.model.will(replies("Through Contact.", "documented", contact=True))
    assert chat.send("How do I reach Alex?")[-1][1]["contact"] is True
