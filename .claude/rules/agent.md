---
paths: ["agent/**/*.py", "agent/pyproject.toml"]
---
# Agent: Google ADK on Cloud Run, Python 3.14, uv

The Agent behind Chat (Unit 7, ADRs 0007 and 0008). A project of its own: it shares no code with `backend/`.

## Tooling

- **uv** only, from `agent/` or with `uv run --directory agent ...`. The run command and the secret names are in `agent/README.md`; values live in git-ignored `agent/.env`.
- `google-adk` is pinned to an exact version. Before you use an ADK interface, read the installed source: it changes between minor versions. Its `ModelArmorPlugin` is not used (portfolio-m19f).

## Layout

- `src/app/main.py`: the HTTP interface. `create_app(model, store)` loads the Knowledge and builds the Starlette app; uvicorn calls it as a factory.
- `src/app/agent.py`: `create_agent(model)`, the model's name and the instruction.
- ADK's own server (`adk api_server`, `get_fast_api_app`) is not used: it exposes sessions and the development UI.
- No FastAPI in our code, as in `backend/`. It is installed only because `google-adk` requires it. Pydantic checks the request body.
- `src/app/chat/`: the contract with the Worker (`models.py`) and the signed state (`state.py`).
- `src/app/knowledge/`: the Knowledge file. `schema.py` holds its tables and versions, `validator.py` the check that the sync and the Agent both run. Raise `FORMAT_VERSION` with every change to the tables. `store.py` holds the published files, `embeddings.py` the vectors.
- `src/app/knowledge/sync/`: the command that builds and publishes the file (`src/sync_knowledge.py` starts it). Raise `CHUNKING_VERSION` when a page is cut differently or its text goes to the embedding model in another form: otherwise unchanged pages keep their old vectors.
- `src/app/knowledge/search.py`: both rankings, their merge and the cut-off; `tools.py` wraps it for the model. The cut-off comes from the evaluation (`src/evaluate_search.py`), so change it only with new results, and don't tune the search to single questions of the set. Its `names` are what the Agent's model really passed to the tool: check them again when the tool's docstring or the model changes.
- Front matter is read as YAML 1.2 (`ruamel.yaml`): PyYAML refuses addresses the Vault uses.

## Behaviour

- Nothing is remembered between requests. Each one runs in a new ADK session that is deleted afterwards.
- Errors carry a static text, never exception text.

## Tests

- The Agent is tested through HTTP (`TestClient(create_app(model, store))`, with a store of its own: the default is the developer's `.knowledge/`) with a `BaseLlm` subclass in place of Gemini; contracts are tested on their own functions. No test needs a key, calls Google or spends credit.
