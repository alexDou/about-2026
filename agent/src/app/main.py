"""The Agent's HTTP interface."""

from google.adk.apps import App
from google.adk.models import BaseLlm
from google.adk.runners import InMemoryRunner
from google.genai import types
from pydantic import BaseModel, ValidationError
from starlette.applications import Starlette
from starlette.requests import Request
from starlette.responses import JSONResponse
from starlette.routing import Route

from app.agent import MODEL, create_agent
from app.chat.models import AgentRequest

# ADK files every session under a user; the Agent knows no Visitor's identity.
USER_ID = "visitor"


class ChatResponse(BaseModel):
    """Until Unit 7.4 answers with the contract's events and reads the state."""

    text: str


async def answer(runner: InMemoryRunner, message: str) -> str:
    """Runs the Agent on one message, in a session that is deleted afterwards."""
    session = await runner.session_service.create_session(app_name=runner.app_name, user_id=USER_ID)
    texts: list[str] = []
    try:
        async for event in runner.run_async(
            user_id=USER_ID,
            session_id=session.id,
            new_message=types.Content(role="user", parts=[types.Part.from_text(text=message)]),
        ):
            if event.is_final_response() and event.content:
                texts += [part.text for part in event.content.parts or [] if part.text]
    finally:
        await runner.session_service.delete_session(
            app_name=runner.app_name, user_id=USER_ID, session_id=session.id
        )
    return "".join(texts)


def error_response(status: int, detail: str) -> JSONResponse:
    return JSONResponse({"detail": detail}, status_code=status)


def create_app(model: str | BaseLlm = MODEL) -> Starlette:
    runner = InMemoryRunner(app=App(name="app", root_agent=create_agent(model)))

    async def chat(request: Request) -> JSONResponse:
        try:
            body = AgentRequest.model_validate_json(await request.body())
        except ValidationError:
            return error_response(422, "Invalid request")
        text = await answer(runner, body.message)
        if not text:
            # The model was blocked or stopped without writing anything.
            return error_response(503, "The Agent is unavailable")
        return JSONResponse(ChatResponse(text=text).model_dump())

    return Starlette(routes=[Route("/chat", chat, methods=["POST"])])
