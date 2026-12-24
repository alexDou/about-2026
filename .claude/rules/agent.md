---
paths: ["agent/**/*.py", "agent/pyproject.toml"]
---
# Agent: Google ADK on Cloud Run, Python 3.14, uv

The Agent behind Chat (Unit 7, ADRs 0007 and 0008). A project of its own: it shares no code with `backend/`.

## Tooling

- **uv** only, from `agent/` or with `uv run --directory agent ...`. The run command and the secret names are in `agent/README.md`; values live in git-ignored `agent/.env`.
- `google-adk` is pinned to an exact version. Before you use an ADK interface, read the installed source: it changes between minor versions. Its `ModelArmorPlugin` also needs the `google-cloud-modelarmor` package.

## Layout

- `src/app/main.py`: the HTTP interface. `create_app(model)` builds the Starlette app; uvicorn calls it as a factory.
- `src/app/agent.py`: `create_agent(model)`, the model's name and the instruction.
- ADK's own server (`adk api_server`, `get_fast_api_app`) is not used: it exposes sessions and the development UI.
- No FastAPI in our code, as in `backend/`. It is installed only because `google-adk` requires it. Pydantic checks the request body.

## Behaviour

- Nothing is remembered between requests. Each one runs in a new ADK session that is deleted afterwards.
- Errors carry a static text, never exception text.

## Tests

- They go through HTTP (`TestClient(create_app(model))`) with a `BaseLlm` subclass in place of Gemini. No test needs a key, calls Google or spends credit.
