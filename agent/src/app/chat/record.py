"""The log record of one message: what was asked, what was answered and what the answer rests on.

It holds no IP address and nothing that tells who the Visitor is. Cloud Run reads each line of JSON
on standard output as a structured entry; `log` is what the log bucket and the saved search pick.
"""

from typing import Literal

from google.adk.events import Event
from google.genai import types
from pydantic import AwareDatetime, BaseModel, PrivateAttr

from app.chat.reply import Evidence


class Tokens(BaseModel):
    input: int = 0
    output: int = 0


class ChatRecord(BaseModel):
    log: Literal["chat"] = "chat"
    time: AwareDatetime
    conversation_id: str
    question: str
    answer: str = ""
    """What the Visitor was shown, also when it was withdrawn afterwards."""
    evidence: Evidence | None = None
    pages: list[str] = []
    """The ids of the pages the tools returned. The core is always there and not listed."""
    blocked: bool = False
    tokens: Tokens = Tokens()
    # Of the model's earlier responses. The pieces of one response each carry its total so far.
    _earlier: Tokens = PrivateAttr(default_factory=Tokens)

    def add(self, event: Event) -> None:
        """Counts what one event of the run used."""
        if usage := event.usage_metadata:
            self.tokens = Tokens(
                input=self._earlier.input + (usage.prompt_token_count or 0),
                output=self._earlier.output + _written(usage),
            )
            if not event.partial:
                self._earlier = self.tokens
        found = [id for result in event.get_function_responses() for id in _pages(result)]
        self.pages = list(dict.fromkeys([*self.pages, *found]))

    def write(self) -> None:
        print(self.model_dump_json(), flush=True)


def _written(usage: types.GenerateContentResponseUsageMetadata) -> int:
    return (usage.candidates_token_count or 0) + (usage.thoughts_token_count or 0)


def _pages(result: types.FunctionResponse) -> list[str]:
    response = result.response or {}
    pages = response.get("pages", [response])
    return [page["id"] for page in pages if "id" in page]
