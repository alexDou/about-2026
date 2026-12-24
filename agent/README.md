# Portfolio Agent

The AI Agent behind Chat, built with Google ADK and served by Starlette (ADRs 0007 and 0008). It will run on Cloud Run (Unit 8), where only the Worker in `backend/` can call it.

```sh
uv sync         # install
uv run uvicorn --app-dir src --factory app.main:create_app --port 8788   # starts without a key
uv run --env-file .env uvicorn --app-dir src --factory app.main:create_app --port 8788   # answers, with the key in agent/.env
uv run pytest   # tests: the model is mocked, no key needed
uv run ruff check . && uv run ruff format --check .
```

```sh
curl localhost:8788/chat -H 'content-type: application/json' -d '{"message": "Hello"}'
```

The Agent starts without a key, but answering needs one, and every answer costs credit.

## Environment

In development the secrets are in `agent/.env` (git-ignored). Never commit values.

| Secret | What it is | Where it comes from |
| --- | --- | --- |
| `GEMINI_API_KEY` | Key for the Gemini API, on the paid tier with prepaid credit (ADR 0008) | The Owner's Google project (portfolio-62g4) |
| `CHAT_STATE_HMAC_KEY` | Secret that signs and checks the signed state of a Conversation; the same value in `backend/.env` | Generate it yourself: `openssl rand -hex 32` |

```sh
# agent/.env
GEMINI_API_KEY=...
CHAT_STATE_HMAC_KEY=...
```
