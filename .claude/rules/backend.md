---
paths: ["backend/**/*.py", "backend/wrangler.jsonc", "backend/pyproject.toml"]
---
# Python backend: a Python Worker on Cloudflare, Python 3.14, uv

Kept beside the API in use, `backend-ts/` (ADR 0010). It is not deployed: new work goes into `backend-ts/`, and this one changes only when the user asks.

The API is a Python Worker (Pyodide) with no web framework (ADR 0006). FastAPI, Starlette and uvicorn are not used.

## Tooling

- Python and deps are managed by **uv** only: `uv add`, `uv sync`, `uv run`. Never `pip install` or a hand-made venv.
- Run from `backend/`, or pass `uv run --directory backend ...`.
- Local dev: `uv run pywrangler dev` serves the Worker on `http://127.0.0.1:8787` (`dev` in `wrangler.jsonc`). The frontend dev server proxies `/api` there. pywrangler needs uv ≥ 0.13.4 and Node (it runs wrangler through npx); it vendors `[project].dependencies` into `python_modules/` (git-ignored), pinned by `pylock.toml` (committed, like `uv.lock`).
- Local secrets: wrangler reads `backend/.env` (git-ignored). Never commit values. The names are in `backend/README.md`.
- `compatibility_date` in `wrangler.jsonc` also picks the Worker's Python version; `.python-version` and `requires-python` follow it, so pytest runs the Python the Worker runs.
- Lint and format with ruff (`uv run ruff check .`, `uv run ruff format .`). Config lives in `backend/pyproject.toml`.
- Tests: `uv run pytest`, in plain CPython. They call `dispatch()` (or a handler) with an `ApiRequest` and assert on the `ApiResponse`; dependencies are mocked along their contracts.

## Layout

- `src/entry.py`: the Worker's entry and the **only** module that imports the Workers runtime (`workers`, `js`). It turns the runtime request into an `ApiRequest`, calls `dispatch()` and turns the `ApiResponse` back. Keep it thin; it is not unit-tested, so check a change to it with `pywrangler dev`: Pyodide's standard library has gaps CPython has not. It has no OpenSSL, so what needs it (`hashlib.pbkdf2_hmac`, signing) goes through Web Crypto (`crypto.subtle`) here.
- `src/app/`: plain Python. `http.py` (the `ApiRequest` / `ApiResponse` values, `json_response`, `error_response`), `text.py` (text rules every request field shares), `human_check.py` (shared by Contact and Chat), `routes.py` (the route table), one module or package per feature area (`health.py`, `contact/`, `chat/`).
- Tests in `backend/tests/` mirror `src/app/` (`app/routes.py` → `tests/test_routes.py`).

## API shape

- Every route is a row in `ROUTES` (`src/app/routes.py`), keyed by method and exact path, and the path starts with `/api/`. An unknown path answers 404, a known path with another method 405.
- A handler is `async def handler(request: ApiRequest, dependencies: Dependencies) -> ApiResponse`. `Dependencies` (`src/app/dependencies.py`) holds what a handler needs from the runtime as plain Python values: the mailer (a `ContactMailer`, whose `EmailMailer` wraps the `send_email` binding with `MAIL_FROM` and `MAIL_TO`), the human check (a `HumanCheck`, whose `AltchaHumanCheck` wraps the `altcha` library with `ALTCHA_HMAC_KEY` and gets its PBKDF2 from `entry.py`), the Agent (an `Agent`, whose `HttpAgent` is the only code that calls it), the key of the signed state, the clock and `run_in_background` for work the response does not wait for. `entry.py` builds it per request and passes it to `dispatch(request, dependencies)`; tests pass mocks. Nothing in `app/` imports the runtime. Add a field when a handler needs one (the rate limiter in Unit 8).
- Request and response bodies are Pydantic models, sent with `json_response(model)` (by alias, `None` fields left out: `api-contract.md`). Never hand-build JSON strings or return untyped dicts.
- Errors: `error_response(status, detail)` with a stable, static `detail`. Never put raw exception text or tracebacks in a response. Log the detail server-side.
- A response with an empty body is sent with no body (204 must have none). A body that is an async generator of bytes is streamed; it is closed when the client leaves.
- What must outlive a request (the Agent's ID token) lives in a module-level cache in `entry.py`. Share values only: a request cannot wait for another one's connection.

## AI models

The Worker calls no AI model. Chat goes to the Agent, which runs on paid Gemini (ADR 0008). Ask the user before wiring any other provider.
