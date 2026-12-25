"""`GET /api/chat/challenge` and `POST /api/chat`. Nothing is stored: the message is checked, then
the Agent's answer is streamed."""

import logging

from pydantic import ValidationError

from app.chat.agent import AgentUnavailableError
from app.chat.models import (
    CONVERSATION_MAX_MESSAGES,
    AgentRequest,
    ChatAccess,
    ChatRequest,
    ChatStatus,
)
from app.chat.relay import relay
from app.chat.state import UNRELATED_MAX, StateError, read_state
from app.dependencies import Dependencies
from app.http import ApiRequest, ApiResponse, error_response
from app.human_check import challenge_response

logger = logging.getLogger(__name__)


async def get_challenge(_request: ApiRequest, dependencies: Dependencies) -> ApiResponse:
    """The Panel asks for the challenge when it opens, so the Agent can start before the first
    message."""
    dependencies.run_in_background(dependencies.agent.wake())
    return challenge_response(dependencies.human_check.create_challenge())


async def post_message(request: ApiRequest, dependencies: Dependencies) -> ApiResponse:
    """The order: human check or state, field rules, Agent. (Unit 8 adds the rate limit before
    them.) A bot learns nothing about the field rules."""
    refusal = await _refusal(request.body, dependencies)
    if refusal:
        logger.warning("Chat message refused: %s", refusal)
        return error_response(ChatStatus.REFUSED, refusal)
    try:
        chat = ChatRequest.model_validate_json(request.body)
    except ValidationError:
        # Not logged: the message is the Visitor's.
        return error_response(ChatStatus.INVALID_MESSAGE, "Invalid message")
    # `AgentRequest` has no `altcha`, so it is dropped here.
    agent_request = AgentRequest.model_validate(chat.model_dump(exclude_none=True))
    try:
        stream = await dependencies.agent.ask(agent_request)
    except AgentUnavailableError as error:
        logger.warning("The Agent is unavailable: %s", error)
        return error_response(ChatStatus.UNAVAILABLE, "The Agent is unavailable")
    return ApiResponse(
        status=ChatStatus.STREAM,
        body=relay(stream),
        headers={"content-type": "text/event-stream", "cache-control": "no-store"},
    )


async def _refusal(body: bytes, dependencies: Dependencies) -> str | None:
    """Why the message is not let in, or None."""
    try:
        access = ChatAccess.model_validate_json(body)
    except ValidationError:
        return "Invalid request"
    if access.state is not None:
        return None if _can_go_on(access.state, dependencies) else "Invalid state"
    if access.altcha is None or not await dependencies.human_check.verify(access.altcha):
        return "Human check failed"
    return None


def _can_go_on(signed: str, dependencies: Dependencies) -> bool:
    try:
        state = read_state(signed, dependencies.chat_state_key, dependencies.clock())
    except StateError:
        return False
    return state.unrelated < UNRELATED_MAX and state.messages < CONVERSATION_MAX_MESSAGES
