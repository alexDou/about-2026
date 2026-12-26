# Personal Portfolio

## Architecture

- **Frontend (`frontend/`)**: Octane SPA (React-style, compiled), components in TSRX (`.tsrx`), TypeScript 7 checked by tsrs, Rspack, Oxc for lint and format, CSS Modules, Vitest, Cucumber + Playwright.
- **API (`backend-ts/`)**: a TypeScript Worker on Cloudflare (ADR 0010), a plain route table with no web framework, zod, TypeScript 7 checked by `tsc`, Vitest in the Workers runtime, Oxc for lint and format. All routes are under `/api`; the frontend dev server proxies `/api` to `:8787` (`pnpm --dir backend-ts dev`).
- **Python backend (`backend/`)**: the same API as a Python Worker (ADR 0006), kept but not deployed. New work goes into `backend-ts/`.
- **Agent (`agent/`)**: the AI Agent behind Chat (Python 3.14, Google ADK, Starlette), for Cloud Run. Only the Worker calls it (`:8788` in development).
- **Infrastructure (`infra/google/`)**: the production project on Google Cloud, in Terraform.
- **Contract**: JSON over HTTP, no codegen. Each side owns its types and they match field for field.

Where code goes: `.claude/rules/structure.md`.

## Method

- **Contract first, in stages** (full protocol: `docs_src/specs/units.md`). Each unit is an epic bean with one child bean per stage:
  - Stage 0 (`X.0`): types and contracts, locked by a contract test on each side.
  - Stage 1..N: each module alone, against mocks of the contracts.
  - Stage Final (`X.N`): E2E on the real frontend build, with the running backend where the unit uses it; under 50 ms per local API round trip.
- **Test first**: every code change starts with a failing test (red → green → refactor).
- **Gate**: `scripts/verify.sh` prints `verify: GREEN` before a task is done or committed.

## Docs

- Tasks: beans in `.beans/` (`docs/agents/issue-tracker.md`; triage tags in `docs/agents/triage-labels.md`).
- Domain vocabulary: `CONTEXT.md`. Architecture decisions: `docs/adr/`. How to use both: `docs/agents/domain.md`.
