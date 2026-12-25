"""An HTTP client that answers from a list and remembers what it was asked."""

from collections.abc import AsyncGenerator, Mapping
from dataclasses import dataclass


class MockResponse:
    def __init__(self, status: int = 200, *chunks: bytes):
        self.status = status
        self._chunks = chunks
        self.closed = False

    async def stream(self) -> AsyncGenerator[bytes]:
        for chunk in self._chunks:
            yield chunk

    async def close(self) -> None:
        self.closed = True


@dataclass(frozen=True)
class Call:
    method: str
    url: str
    headers: Mapping[str, str]
    body: str | None


class MockHttp:
    """An exception among the answers is raised in its place."""

    def __init__(self, *answers: MockResponse | Exception):
        self._answers = list(answers)
        self.calls: list[Call] = []

    async def fetch(
        self, url: str, *, method: str, headers: Mapping[str, str], body: str | None = None
    ) -> MockResponse:
        self.calls.append(Call(method, url, headers, body))
        answer = self._answers.pop(0)
        if isinstance(answer, Exception):
            raise answer
        return answer
