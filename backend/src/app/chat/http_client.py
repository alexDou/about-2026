"""What the Agent client needs from the Workers runtime to call other servers."""

from collections.abc import AsyncGenerator, Mapping
from typing import Final, Protocol

# Cloudflare may add the Visitor's address to a Worker's requests under this name; a value set here
# takes its place. Every request carries it.
NO_ADDRESS: Final = {"cf-connecting-ip": "0.0.0.0"}  # noqa: S104


class HttpResponse(Protocol):
    status: int

    def stream(self) -> AsyncGenerator[bytes]:
        """The body as it arrives. Raises when the connection breaks; closing it drops the rest."""
        ...

    async def close(self) -> None:
        """Drops a body that is not read."""
        ...


class HttpClient(Protocol):
    async def fetch(
        self, url: str, *, method: str, headers: Mapping[str, str], body: str | None = None
    ) -> HttpResponse:
        """Follows no redirect. Raises when the server cannot be reached."""
        ...
