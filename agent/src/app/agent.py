"""The Agent: its model, its instruction and its tools, and how one message is run through it."""

from collections.abc import AsyncGenerator, Callable
from contextlib import aclosing
from typing import Any, Final

from google.adk.agents import LlmAgent
from google.adk.agents.readonly_context import ReadonlyContext
from google.adk.agents.run_config import RunConfig, StreamingMode
from google.adk.apps import App
from google.adk.events import Event
from google.adk.models import BaseLlm, Gemini
from google.adk.models._capabilities import LlmCapabilities
from google.adk.runners import InMemoryRunner
from google.adk.telemetry.context import ContentCapturingMode, TelemetryConfig
from google.adk.tools import BaseTool, ToolContext
from google.genai import types

from app.chat.conversation import Conversation
from app.chat.reply import Reply
from app.knowledge.search import Knowledge
from app.knowledge.tools import QueryEmbeddings, create_tools

# ADR 0008.
MODEL: Final = "gemini-3.5-flash-lite"

# For one message.
MAX_TOOL_CALLS: Final = 5
# One request to the model for each call, one for the answer, and one to learn that the calls are
# used up.
_MAX_MODEL_CALLS: Final = MAX_TOOL_CALLS + 2

# Room for the longest answer in any language and for the model's thinking. The answer itself is
# cut at `ANSWER_MAX_LENGTH`; this only bounds what a runaway reply can cost.
_MAX_OUTPUT_TOKENS: Final = 4096

NO_CALLS_LEFT: Final = "No tool calls are left for this message. Answer from what you have."

# At the end of the instruction, nearest to the message: a small model keeps to these best there.
_REMINDERS: Final = (
    "Answer in the language this message is written in, also when the pages or your earlier "
    "answers are in another.\n\n"
    "Food, nutrition, health and sport are topics of this site, whoever they are asked about.\n\n"
    "When it asks about Alex or one of these topics, call `search_knowledge` before you answer, "
    "also when the pages above seem to answer it. Only a topic you decline or leave to him needs "
    "no search.\n\n"
)

# Where the Conversation stands, for the end of the instruction: by its Unrelated prompts so far.
IF_UNRELATED: Final = (
    "If this message is `unrelated`, refuse politely in one sentence and say what you can help "
    "with.",
    "The Visitor has already sent one unrelated message. If this one is `unrelated` too, the "
    "answer has two sentences: a polite refusal, then the warning that the next unrelated message "
    "closes the conversation, which is still open now. Never leave the warning out. If this "
    "message is not `unrelated`, don't mention any of this.",
    "The Visitor has already sent two unrelated messages. If this one is `unrelated` too, leave "
    "the answer empty: the site closes the conversation. If it is not, don't mention this.",
)

# Keys of the ADK session.
_UNRELATED: Final = "unrelated"
_TOOL_CALLS: Final = "tool_calls"

# Otherwise ADK writes messages and tool results into its trace spans.
_NO_TEXT_IN_TRACES: Final = TelemetryConfig(capture_message_content=ContentCapturingMode.NO_CONTENT)

# ADK files every session under a user; the Agent knows no Visitor's identity.
_USER_ID: Final = "visitor"


class ReplyingGemini(Gemini):
    """Gemini 3 takes tools and a reply schema together. ADK expects that on Vertex AI only and
    would ask for the reply through a tool call instead, which does not stream."""

    @property
    def capabilities(self) -> LlmCapabilities:
        return super().capabilities.model_copy(update={"output_schema_and_tools": True})


def create_runner(
    model: str | BaseLlm, knowledge: Knowledge, embeddings: QueryEmbeddings
) -> InMemoryRunner:
    agent = LlmAgent(
        name="portfolio_agent",
        model=ReplyingGemini(model=model) if isinstance(model, str) else model,
        instruction=_instruction(knowledge),
        generate_content_config=types.GenerateContentConfig(max_output_tokens=_MAX_OUTPUT_TOKENS),
        before_tool_callback=_limit_tool_calls,
        tools=[*create_tools(knowledge, embeddings)],
        output_schema=Reply,
    )
    return InMemoryRunner(app=App(name="app", root_agent=agent))


def _instruction(knowledge: Knowledge) -> Callable[[ReadonlyContext], str]:
    """The core, then what differs between messages. A function, because ADK would read braces in
    a plain text as names to fill in."""
    policy, *pages = knowledge.core()
    known = "\n\n".join(f'<page title="{page.title}">\n{page.text}\n</page>' for page in pages)
    core = f"{policy.text}\n\n## What you know about Alex\n\n{known}"
    message = f"## This message\n\n{_REMINDERS}"
    return lambda context: f"{core}\n\n{message}{IF_UNRELATED[context.state[_UNRELATED]]}"


def _limit_tool_calls(
    tool: BaseTool, args: dict[str, Any], tool_context: ToolContext
) -> dict[str, Any] | None:
    calls = tool_context.state.get(_TOOL_CALLS, 0) + 1
    tool_context.state[_TOOL_CALLS] = calls
    return {"message": NO_CALLS_LEFT} if calls > MAX_TOOL_CALLS else None


async def run_agent(
    runner: InMemoryRunner, conversation: Conversation, message: str
) -> AsyncGenerator[Event]:
    """Runs the Agent on one message, in a session that is deleted afterwards."""
    earlier = [
        content
        for turn in conversation.turns
        for content in (types.UserContent(turn.message), types.ModelContent(turn.answer))
    ]
    session = await runner.session_service.create_session(
        app_name=runner.app_name, user_id=_USER_ID, state={_UNRELATED: conversation.unrelated}
    )
    try:
        run = runner.run_async(
            user_id=_USER_ID,
            session_id=session.id,
            new_message=types.UserContent(message),
            run_config=RunConfig(
                streaming_mode=StreamingMode.SSE,
                model_input_context=earlier,
                max_llm_calls=_MAX_MODEL_CALLS,
                telemetry=_NO_TEXT_IN_TRACES,
            ),
        )
        async with aclosing(run) as events:
            async for event in events:
                yield event
    finally:
        await runner.session_service.delete_session(
            app_name=runner.app_name, user_id=_USER_ID, session_id=session.id
        )
