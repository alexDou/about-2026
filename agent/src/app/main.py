"""The Agent's HTTP interface."""

import logging
import os
from collections.abc import AsyncGenerator
from contextlib import aclosing
from datetime import UTC, datetime
from pathlib import Path
from tempfile import TemporaryDirectory

from google.adk.models import BaseLlm
from pydantic import ValidationError
from starlette.applications import Starlette
from starlette.requests import Request
from starlette.responses import JSONResponse, Response, StreamingResponse
from starlette.routing import Route

from app.agent import MODEL, create_runner
from app.chat.answer import AgentUnavailableError, answer
from app.chat.checks import Checks, ModelArmorChecks
from app.chat.conversation import Conversation
from app.chat.models import AgentRequest, StreamEvent, encode_event
from app.chat.state import StateError
from app.knowledge.embeddings import GeminiEmbeddings
from app.knowledge.loader import KnowledgeUnavailableError, load_knowledge
from app.knowledge.search import Knowledge
from app.knowledge.store import LOCAL_FOLDER, KnowledgeStore, LocalStore
from app.knowledge.tools import QueryEmbeddings
from app.model_armor import ModelArmorError

log = logging.getLogger(__name__)


def error_response(status: int, detail: str) -> JSONResponse:
    return JSONResponse({"detail": detail}, status_code=status)


def load(store: KnowledgeStore, folder: Path) -> Knowledge | None:
    """None when no published file can be used: the Agent then starts, but answers nobody."""
    try:
        return load_knowledge(store, folder).knowledge
    except KnowledgeUnavailableError as error:
        log.error("no Knowledge: %s", error)
        return None


def setting(name: str) -> str | None:
    value = os.environ.get(name)
    if not value:
        log.error("%s is not set", name)
    return value or None


def create_embeddings() -> QueryEmbeddings | None:
    key = setting("GEMINI_API_KEY")
    return GeminiEmbeddings(key) if key else None


def create_checks() -> Checks | None:
    prompt = setting("MODEL_ARMOR_PROMPT_TEMPLATE")
    response = setting("MODEL_ARMOR_RESPONSE_TEMPLATE")
    if not (prompt and response):
        return None
    try:
        return ModelArmorChecks(prompt, response)
    except ModelArmorError as error:
        log.error("no checks: %s", error)
        return None


def create_app(
    model: str | BaseLlm = MODEL,
    store: KnowledgeStore | None = None,
    embeddings: QueryEmbeddings | None = None,
    checks: Checks | None = None,
) -> Starlette:
    folder = TemporaryDirectory(prefix="knowledge-")
    knowledge = load(store or LocalStore(LOCAL_FOLDER), Path(folder.name))
    embeddings = embeddings or create_embeddings()
    checks = checks or create_checks()
    key = setting("CHAT_STATE_HMAC_KEY")
    runner = create_runner(model, knowledge, embeddings) if knowledge and embeddings else None

    async def chat(request: Request) -> Response:
        try:
            body = AgentRequest.model_validate_json(await request.body())
        except ValidationError:
            return error_response(422, "Invalid request")
        if runner is None or checks is None or key is None:
            return error_response(503, "The Agent is unavailable")
        try:
            conversation = (
                Conversation.resume(body.state, key, datetime.now(UTC))
                if body.state
                else Conversation.new()
            )
        except StateError:
            return error_response(400, "Invalid state")
        events = answer(runner, checks, conversation, body.message, key)
        try:
            # Once the stream has started, the status can no longer say that the model is down.
            first = await anext(events)
        except AgentUnavailableError:
            return error_response(503, "The Agent is unavailable")
        return StreamingResponse(
            encoded(first, events),
            media_type="text/event-stream",
            headers={"cache-control": "no-store"},
        )

    app = Starlette(routes=[Route("/chat", chat, methods=["POST"])])
    # The folder is deleted with the app, not before.
    app.state.knowledge_folder = folder
    return app


async def encoded(first: StreamEvent, events: AsyncGenerator[StreamEvent]) -> AsyncGenerator[str]:
    async with aclosing(events):
        yield encode_event(first)
        async for event in events:
            yield encode_event(event)
