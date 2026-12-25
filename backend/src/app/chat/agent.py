"""The Agent client: the only module that calls the Agent (`agent/`, on Cloud Run)."""

import logging
from collections.abc import AsyncGenerator, Awaitable, Callable

from app.chat.http_client import NO_ADDRESS, HttpClient, HttpResponse
from app.chat.id_token import IdTokenError
from app.chat.models import AgentRequest

logger = logging.getLogger(__name__)


class AgentUnavailableError(Exception):
    """The Agent gives no answer. The message is safe to log: it carries no Visitor data."""


class HttpAgent:
    """The `Agent` the Worker uses. Without `id_token` it does not sign in: for development."""

    def __init__(
        self,
        http: HttpClient,
        url: str,
        id_token: Callable[[], Awaitable[str]] | None = None,
    ):
        self._http = http
        self._chat_url = f"{url}/chat"
        self._id_token = id_token

    async def ask(self, request: AgentRequest) -> AsyncGenerator[bytes]:
        response = await self._call("POST", request.model_dump_json(exclude_none=True))
        if response.status != 200:
            await response.close()
            raise AgentUnavailableError(f"it answered {response.status}")
        return response.stream()

    async def wake(self) -> None:
        """Any request starts the Agent, so this asks for nothing: `GET` answers 405. It also leaves
        the ID token ready for the first message."""
        try:
            response = await self._call("GET")
            await response.close()
        except Exception as error:
            logger.warning("The Agent was not woken: %s", error)

    async def _call(self, method: str, body: str | None = None) -> HttpResponse:
        headers = dict(NO_ADDRESS)
        if body is not None:
            headers["content-type"] = "application/json"
        try:
            if self._id_token:
                headers["authorization"] = f"Bearer {await self._id_token()}"
            return await self._http.fetch(self._chat_url, method=method, headers=headers, body=body)
        except IdTokenError as error:
            raise AgentUnavailableError(str(error)) from error
        except Exception as error:
            raise AgentUnavailableError("it cannot be reached") from error
