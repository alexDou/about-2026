"""The Worker's entry: the only module that imports the Workers runtime (ADR 0006).

It turns the runtime's request into an `ApiRequest`, hands it to the route table and turns the
`ApiResponse` back. Everything behind it is plain Python that pytest runs in CPython.
"""

from asyncio import CancelledError, create_task
from contextlib import aclosing, suppress
from datetime import UTC, datetime
from functools import cache
from urllib.parse import urlsplit

from js import Object, TransformStream, crypto
from pyodide.ffi import JsException, to_js
from workers import Response, WorkerEntrypoint, fetch

from app.chat.agent import HttpAgent
from app.chat.id_token import GoogleIdToken
from app.contact.mailer import EmailMailer
from app.dependencies import Dependencies
from app.http import ApiRequest
from app.human_check import AltchaHumanCheck
from app.routes import dispatch


def clock() -> datetime:
    return datetime.now(UTC)


class EmailBindingAdapter:
    """The `send_email` binding takes a JavaScript object: this hands it the message as one."""

    def __init__(self, binding):
        self._binding = binding

    async def send(self, message):
        return await self._binding.send(to_js(message, dict_converter=Object.fromEntries))


class HttpResponseAdapter:
    def __init__(self, response):
        self.status = response.status
        self._body = response.body

    async def stream(self):
        if self._body is None:
            return
        reader = self._body.getReader()
        try:
            while not (piece := await reader.read()).done:
                yield piece.value.to_bytes()
        finally:
            # A broken body cannot be cancelled any more.
            with suppress(JsException):
                await reader.cancel()

    async def close(self):
        if self._body is not None:
            await self._body.cancel()


class HttpClientAdapter:
    async def fetch(self, url, *, method, headers, body=None):
        options = {"method": method, "headers": dict(headers), "redirect": "manual"}
        if body is not None:
            options["body"] = body
        return HttpResponseAdapter(await fetch(url, **options))


async def sign(private_key: bytes, data: bytes) -> bytes:
    algorithm = to_js(
        {"name": "RSASSA-PKCS1-v1_5", "hash": "SHA-256"}, dict_converter=Object.fromEntries
    )
    key = await crypto.subtle.importKey(
        "pkcs8", to_js(private_key), algorithm, False, to_js(["sign"])
    )
    return (await crypto.subtle.sign(algorithm, key, to_js(data))).to_bytes()


async def pbkdf2(password: bytes, salt: bytes, iterations: int, length: int) -> bytes:
    algorithm = to_js(
        {"name": "PBKDF2", "hash": "SHA-256", "salt": salt, "iterations": iterations},
        dict_converter=Object.fromEntries,
    )
    key = await crypto.subtle.importKey(
        "raw", to_js(password), "PBKDF2", False, to_js(["deriveBits"])
    )
    return (await crypto.subtle.deriveBits(algorithm, key, length * 8)).to_bytes()


@cache
def id_token_source(service_account_key: str, audience: str) -> GoogleIdToken:
    """One for the isolate, which outlives a request: it holds the token."""
    return GoogleIdToken(HttpClientAdapter(), sign, clock, service_account_key, audience)


async def write_stream(stream, writer):
    try:
        async with aclosing(stream):
            async for chunk in stream:
                await writer.write(to_js(chunk))
        await writer.close()
    except Exception:
        await writer.abort()
        raise


async def send_stream(stream, writable):
    """Until the stream ends or the Visitor leaves; closing the stream then stops the Agent."""
    writer = writable.getWriter()
    writing = create_task(write_stream(stream, writer))
    # When the Visitor leaves, `closed` rejects, but a write that waits for them never returns. It
    # rejects without a reason, which `await` cannot raise: hence the callback.
    writer.closed.catch(lambda _: writing.cancel())
    with suppress(CancelledError):
        await writing


class Default(WorkerEntrypoint):
    def setting(self, name: str) -> str:
        """Empty when it is not set: only the routes that need it may fail."""
        return getattr(self.env, name, None) or ""

    def dependencies(self) -> Dependencies:
        mailer = EmailMailer(
            binding=EmailBindingAdapter(self.env.EMAIL),
            sender=self.setting("MAIL_FROM"),
            recipient=self.setting("MAIL_TO"),
        )
        agent_url = self.setting("AGENT_URL").rstrip("/")
        agent_key = self.setting("AGENT_SERVICE_ACCOUNT_KEY")
        agent = HttpAgent(
            HttpClientAdapter(),
            agent_url,
            id_token=id_token_source(agent_key, agent_url) if agent_key else None,
        )
        return Dependencies(
            mailer=mailer,
            human_check=AltchaHumanCheck(self.setting("ALTCHA_HMAC_KEY"), clock, pbkdf2),
            agent=agent,
            chat_state_key=self.setting("CHAT_STATE_HMAC_KEY"),
            clock=clock,
            run_in_background=self.ctx.waitUntil,
        )

    async def fetch(self, request):
        api_request = ApiRequest(
            method=request.method.value,
            path=urlsplit(request.url).path,
            headers={name.lower(): value for name, value in request.headers.items()},
            body=await request.bytes(),
        )
        api_response = await dispatch(api_request, self.dependencies())
        body = api_response.body or None
        if body is not None and not isinstance(body, str):
            pipe = TransformStream.new()
            self.ctx.waitUntil(send_stream(body, pipe.writable))
            body = pipe.readable
        return Response(body, status=api_response.status, headers=dict(api_response.headers))
