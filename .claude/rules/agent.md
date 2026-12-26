---
paths: ["agent/**/*.py", "agent/pyproject.toml"]
---
# Agent: Google ADK on Cloud Run, Python 3.14, uv

The Agent behind Chat (Unit 7, ADRs 0007 and 0008). A project of its own: it shares no code with `backend/`.

## Tooling

- **uv** only, from `agent/` or with `uv run --directory agent ...`. The run command and the secret names are in `agent/README.md`; values live in git-ignored `agent/.env`.
- `google-adk` is pinned to an exact version. Before you use an ADK interface, read the installed source: it changes between minor versions. Its `ModelArmorPlugin` is not used (portfolio-m19f).

## Layout

- `src/app/main.py`: the HTTP interface. `create_app(model, store, embeddings, checks)` loads the Knowledge and builds the Starlette app; uvicorn calls it as a factory.
- `src/app/agent.py`: the model, the instruction built from the core, the caps on tool calls, and `run_agent`, one message in one ADK session.
- The answer policy is `src/app/knowledge/sync/policy.md`. The sync puts it first in the core, so a change reaches the Agent only after a sync. Its names of evidence are those of `Evidence` in `src/app/chat/reply.py`: change both together. The same goes for the 5 tool calls (`MAX_TOOL_CALLS` in `agent.py`). `agent.py` adds what stands closest to the message: reminders of the rules a small model forgets, and how to treat an Unrelated prompt.
- ADK's own server (`adk api_server`, `get_fast_api_app`) is not used: it exposes sessions and the development UI.
- No FastAPI in our code, as in `backend/`. It is installed only because `google-adk` requires it. Pydantic checks the request body.
- `src/app/chat/`: the contract with the Worker (`models.py`) and the signed state (`state.py`); `answer.py` turns the model's reply into events, `conversation.py` counts messages and Unrelated prompts, `reply.py` is the JSON form the model answers in, `record.py` the log record.
- `src/app/chat/checks.py`: Model Armor on the Visitor's message and, beside the model's stream, on the answer. Nothing else is sent to it. `src/app/model_armor.py` is the client, which the sync's page check uses too.
- `src/app/knowledge/`: the Knowledge file. `schema.py` holds its tables and versions, `validator.py` the check that the sync and the Agent both run. Raise `FORMAT_VERSION` with every change to the tables. `store.py` holds the published files, `embeddings.py` the vectors.
- `src/app/knowledge/sync/`: the command that builds and publishes the file (`src/sync_knowledge.py` starts it). `bucket_store.py` publishes to the production bucket. The workflow that runs it is in the Vault's repository and takes the code from `main` here, so a change of the command's arguments has to change both. Its messages go into that workflow's log: they name a page, never its text. Raise `CHUNKING_VERSION` when a page is cut differently or its text goes to the embedding model in another form: otherwise unchanged pages keep their old vectors.
- `src/app/knowledge/search.py`: both rankings, their merge and the cut-off; `tools.py` wraps it for the model. The cut-off comes from the evaluation (`src/evaluate_search.py`), so change it only with new results, and don't tune the search to single questions of the set. Its `names` are what the Agent's model really passed to the tool: check them again when the tool's docstring or the model changes.
- `src/app/chat/evaluation.py`: the answer evaluation (`src/evaluate_answers.py`), run by hand because it costs credit. Run it after a change to the policy, the reminders in `agent.py` or the model, and read its report: a reminder added for one mistake can weaken another (a sentence on food inside the search reminder stopped the model from searching). Don't write the set's questions into the policy.
- Front matter is read as YAML 1.2 (`ruamel.yaml`): PyYAML refuses addresses the Vault uses.

## Behaviour

- Nothing is remembered between requests. Each one runs in a new ADK session that is deleted afterwards.
- The model only says what a message is; what follows from it (the count, the end of the Conversation, the link to Contact) is decided in code.
- Only `answer` of the reply is shown. The order of the reply's fields matters: each one steers what the model writes after it.
- A model that cannot be reached, or a message that cannot be checked, answers `503`; a failure after the model's first response, or an answer that cannot be checked, the `error` event.
- Nothing the model writes is shown before `checked` has passed it: a new way to show text goes through it as well.
- Errors carry a static text, never exception text.
- ADK's trace spans hold no message text (`run_agent` switches it off). ADK still records a failed run's exception with its text: whatever exports the spans has to drop that.

## Tests

- The Agent is tested through HTTP: the `chat` fixture has a store of its own (the default is the developer's `.knowledge/`) and `tests/chat/mock_model.py` in place of Gemini; contracts are tested on their own functions. No test needs a key, calls Google or spends credit.
