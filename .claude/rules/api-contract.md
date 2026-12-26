---
paths: ["backend-ts/src/**/*.ts", "backend/src/**/*.py", "frontend/src/services/**/*.ts", "agent/src/app/chat/**/*.py"]
---
# API Contract: frontend ↔ backend ↔ agent

There is no codegen. Each side owns its own types, and they must match exactly. The contract is the source of truth (Stage 0 of every unit).

## Where the types live

- Backend: zod schemas in the area that serves them (`backend-ts/src/app/<area>/schema.ts`), with their types inferred from them.
- Python backend (`backend/`, kept beside it, ADR 0010): Pydantic models. It is not deployed, so a contract change need not touch it.
- Frontend: the matching `type` in the service chunk that calls the endpoint (`frontend/src/services/<area>/types.ts`).
- Agent: `agent/src/app/chat/models.py` and `state.py` mirror the Worker's `backend-ts/src/app/chat/`. The signed state is checked on both sides against one test vector made with `openssl`; never regenerate it with our own code.

## Invariants

- Field names, optionality and literal values are identical on both sides. An optional field (`field?` in TS, `T | None = None` in Python) is left out of the JSON when it has no value, never sent as `null`: zod's `.optional()` refuses an explicit `null`, and the Agent's models do too. A field that really can be `null` needs both sides changed together. A literal union in TS (`status: "ok"`) is a `Literal["ok"]` or an `Enum` in Python, never a bare `str`.
- One contract change = one commit touching both sides plus their tests.
- Each side locks the contract with its own test before any feature code uses it:
  - backend: `vitest` asserts the exact JSON shape and the status codes: on the schemas in Stage 0 (`contact/_specs_/schema.test.ts`), and through the route table (`dispatch()`) once the endpoint exists;
  - frontend: `vitest` asserts the service parses that same shape (mocked `fetch`).
- UI code never calls `fetch` directly. It goes through `services/`, usually behind a hook.
