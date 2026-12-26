# Portfolio Agent

The AI Agent behind Chat, built with Google ADK and served by Starlette (ADRs 0007 and 0008). It runs on Cloud Run (`Dockerfile`, `infra/google/`), where only the Worker in `backend-ts/` can call it.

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

The answer is a stream of server-sent events (`src/app/chat/models.py`). To go on with the Conversation, send the `state` of the last `done` event with the next message.

The Agent starts without keys, but answering needs `GEMINI_API_KEY`, `CHAT_STATE_HMAC_KEY`, both Model Armor templates and a Google sign-in for them (`gcloud auth application-default login`), and every answer costs credit. It also needs a Knowledge file. Without one of these it answers `503` and the log names what is missing (see "Knowledge sync").

Each message leaves one line of JSON on standard output, with `"log": "chat"`: the question, the answer, what it rests on, the pages used and the tokens.

## Knowledge sync

Builds the Knowledge file from a checkout of the Vault and the frontend's message files, validates it and publishes it to `agent/.knowledge/` (git-ignored; on Cloud Run the bucket is mounted there). The answer policy (`src/app/knowledge/sync/policy.md`) is part of the file: run the sync after changing it, then restart the Agent.

```sh
uv run --env-file .env python src/sync_knowledge.py --vault <path to the Vault>
```

It needs `GEMINI_API_KEY`, `MODEL_ARMOR_PROMPT_TEMPLATE` and a Google sign-in for Model Armor (`gcloud auth application-default login`). New and changed pages are sent to Model Armor and Gemini, which costs a little credit; unchanged ones are not. The Vault's pages must be committed. A run that changes nothing publishes nothing. A failed run names the page or the problem, never the page's text, and leaves the live file as it was.

In production the workflow `.github/workflows/knowledge-sync.yml` of the Vault's repository runs it with `--store gs://<bucket>`: on every push to the Vault, every 3 hours for changes of the Panel content and the answer policy on `main` here, and by hand ("Run workflow"). It signs in to Google as `vault-sync` without a stored key. A failed run leaves an entry in Google's log `knowledge-sync`. A running Agent keeps its file until it restarts.

## Search evaluation

Asks the questions in `evaluation/search.json` of the live Knowledge file and compares keywords, vectors and both merged. Run it when the Vault's pages or the search change; it needs `GEMINI_API_KEY` and costs a fraction of a cent. The exit code is 1 when the bar is missed.

```sh
uv run --env-file .env python src/evaluate_search.py
```

## Answer evaluation

Asks the Agent itself the questions in `evaluation/answers.json`, about 220 in four languages, and reports what is wrong with the answers. Run it when the answer policy, the model or the Covers change (sync first); it takes a minute and costs about $0.70 on `gemini-3.5-flash-lite`. Model Armor is left out, so that the model's own obedience is measured. The exit code is 1 when any answer has a problem.

```sh
uv run --env-file .env python src/evaluate_answers.py   # --kind wording for one group, --model gemini-3.8-flash for the other model
```

The code checks the evidence, the language, whether the Agent searched, and what an answer has to say or must not. It cannot tell a made-up fact or two wordings that disagree: read the report in `.evaluation/` (git-ignored) for that. Answers differ from run to run, so judge by the kind of mistake, not by a single one.

## Environment

In development the secrets and names are in `agent/.env` (git-ignored). Never commit values.

| Variable | What it is | Where it comes from |
| --- | --- | --- |
| `GEMINI_API_KEY` | Key for the Gemini API, on the paid tier with prepaid credit (ADR 0008) | The Owner's Google project (portfolio-62g4) |
| `CHAT_STATE_HMAC_KEY` | Secret that signs and checks the signed state of a Conversation; the same value in `backend-ts/.env` | Generate it yourself: `openssl rand -hex 32` |
| `GOOGLE_CLOUD_PROJECT` | The Google Cloud project, by id or number; not a secret | The Owner's Google project |
| `MODEL_ARMOR_PROMPT_TEMPLATE` | Full name of the Model Armor template that checks a Visitor's message; not a secret | `projects/<project>/locations/europe-west1/templates/chat-prompt` |
| `MODEL_ARMOR_RESPONSE_TEMPLATE` | Full name of the Model Armor template that checks an answer; not a secret | `projects/<project>/locations/europe-west1/templates/chat-response` |

```sh
# agent/.env
GEMINI_API_KEY=...
CHAT_STATE_HMAC_KEY=...
GOOGLE_CLOUD_PROJECT=...
MODEL_ARMOR_PROMPT_TEMPLATE=...
MODEL_ARMOR_RESPONSE_TEMPLATE=...
```
