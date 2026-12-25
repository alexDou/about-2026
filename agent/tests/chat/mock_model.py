"""Stands in for Gemini: plays back what each test scripts, in place of answers that cost credit."""

import asyncio
import json
from collections.abc import AsyncGenerator

from google.adk.models import BaseLlm, LlmRequest, LlmResponse
from google.adk.models._capabilities import LlmCapabilities
from google.genai import types
from pydantic import PrivateAttr

# What the model answers to one request: pieces of a response, pauses, or an error it fails with.
type Response = list[LlmResponse | Exception | float]

# Long enough for a check to finish while the model is still writing.
PAUSE = 0.02


def usage(input: int, output: int) -> types.GenerateContentResponseUsageMetadata:
    return types.GenerateContentResponseUsageMetadata(
        prompt_token_count=input, candidates_token_count=output
    )


def writes(*pieces: str, **fields: object) -> Response:
    """Text that arrives in pieces, then complete, as ADK passes on a stream."""
    return [
        *(LlmResponse(content=types.ModelContent(piece), partial=True) for piece in pieces),
        LlmResponse(content=types.ModelContent("".join(pieces)), partial=False, **fields),
    ]


def replies(
    answer: str, evidence: str = "documented", contact: bool = False, **fields: object
) -> Response:
    """The JSON the model is held to, cut into pieces of a few characters."""
    reply = {
        "basis": "A page.",
        "evidence": evidence,
        "contact": contact,
        "language": "English",
        "answer": answer,
    }
    text = json.dumps(reply)
    return writes(*(text[at : at + 7] for at in range(0, len(text), 7)), **fields)


def writes_slowly(*pieces: str, evidence: str = "documented") -> Response:
    """An answer in the given pieces, with a pause after each one."""
    head = json.dumps({"basis": "", "evidence": evidence, "contact": False, "language": "English"})
    texts = [head[:-1] + ', "answer": "', *(json.dumps(piece)[1:-1] for piece in pieces), '"}']
    *parts, whole = writes(*texts)
    return [step for part in parts for step in (part, PAUSE)] + [whole]


def calls(*tools: tuple[str, dict[str, object]], **fields: object) -> Response:
    parts = [types.Part.from_function_call(name=name, args=args) for name, args in tools]
    return [LlmResponse(content=types.Content(role="model", parts=parts), partial=False, **fields)]


# A tool call that finds pages in `PAGES`.
SEARCH = ("search_knowledge", {"query": "kafka", "technologies_or_companies": ["Kafka"]})


class MockModel(BaseLlm):
    model: str = "mock"
    _script: list[Response] = PrivateAttr(default_factory=list)
    _requests: list[LlmRequest] = PrivateAttr(default_factory=list)

    @property
    def capabilities(self) -> LlmCapabilities:
        return LlmCapabilities(output_schema_and_tools=True)

    def will(self, *responses: Response) -> None:
        self._script += responses

    async def generate_content_async(
        self, llm_request: LlmRequest, stream: bool = False
    ) -> AsyncGenerator[LlmResponse]:
        self._requests.append(llm_request.model_copy(deep=True))
        for response in self._script.pop(0):
            if isinstance(response, Exception):
                raise response
            if isinstance(response, float):
                await asyncio.sleep(response)
                continue
            yield response

    @property
    def requests(self) -> list[LlmRequest]:
        return self._requests


def sent_texts(request: LlmRequest) -> list[tuple[str | None, str]]:
    """Role and text of everything sent, tool calls and results left out."""
    return [
        (content.role, part.text)
        for content in request.contents
        for part in content.parts or []
        if part.text
    ]


def tool_results(request: LlmRequest) -> list[dict]:
    return [
        part.function_response.response
        for content in request.contents
        for part in content.parts or []
        if part.function_response
    ]
