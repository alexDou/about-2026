# Personal Portfolio

## System Architecture

Decoupled frontend/backend/agent architecture following Clean Architecture & Ousterhout Deep Modules:

- **Frontend (`frontend/`)**: Octane SPA (React-style, compiled) · components in TSRX (`.tsrx`) · TypeScript 7 type-checked by tsrs · Rspack bundler · Oxc for TS stripping, minify, lint (`oxlint`) and format (`oxfmt`), both served by `@tsrx/oxc` · CSS Modules · Vitest · Cucumber + Playwright. Package manager: pnpm only.
- **Backend (`backend/`)**: a Python Worker on Cloudflare (Python 3.14 on Pyodide, ADR 0006) · no web framework, a plain route table · Pydantic · uv + `pywrangler` · pytest · ruff. All routes under `/api`; the frontend dev server proxies `/api` to `:8787` (`uv run pywrangler dev`).
- **Agent (`agent/`)**: the AI Agent behind Chat (Python 3.14, Google ADK, Starlette), for Cloud Run · uv · pytest · ruff. Only the Worker calls it (`:8788` in development).
- **Contract**: JSON over HTTP. No codegen: each side owns its types and they match field for field (`.claude/rules/api-contract.md`).

## Development Methodology

- **Bean-driven work**: every task is a bean in `.beans/`. The bean body is the spec and the checklist; work starts from it and ends by completing it. See `docs/agents/issue-tracker.md`.
- **Specification Driven Development (SDD)**: the units roadmap lives in `docs_src/specs/units.md`. Each unit becomes an epic bean with one child bean per stage.
- **Contract-First Staged Architecture (Spec & Ticket Generation Protocol)**:
  Every unit or feature specification and bean breakdown strictly follows a 3-stage lifecycle:
  1. **Stage 0: Domains, Interfaces & Contracts First (`Unit X.0`)**: Single source of truth. Where data crosses HTTP, backend and frontend maintain their own types that strictly match and serve as data contracts, locked with a contract test on each side. Where content is static frontend JSON, its TS type plus a test validating the JSON is the contract. Lock contracts before implementing features.
  2. **Stage 1..N: Modules in Isolation (`Unit X.1`, `X.2`, `X.3`, ...)**: Develop each module of the scope (route, service, hook, component) against mocks built on the contracts. No running backend needed for frontend work, and vice versa. Verify each module with its unit/component tests (`pytest`, `vitest`).
  3. **Stage Final: Connect Everything Together (`Unit X.N`)**: Cucumber + Playwright E2E against the real frontend build, plus the running backend for units that use it. Validates the full user flow and the response-time budget (<50ms per local API round trip).
- **Test-Driven Development (TDD)**: Every task begins with a failing test (red → green → refactor).
  - Backend: `uv run --directory backend pytest`, `uv run --directory backend ruff check .`
  - Agent: `uv run --directory agent pytest`, `uv run --directory agent ruff check .`
  - Frontend: `pnpm --dir frontend test`, `pnpm --dir frontend lint`, `pnpm --dir frontend typecheck`
- **End-of-Task Gate (mandatory)**: Every task that changes files ends with `scripts/verify.sh` (frontend, backend, agent and Opengrep lanes in parallel: tests + linters + formatters + typecheck + import cycles + the project's security rules in `.opengrep/rules/`). A task is not done, and must not be committed, until it prints `verify: GREEN`. Pre-existing failures outside your diff are reported by name, never hidden or silenced.

## Code Organization & Directory Invariants

Full rule: `.claude/rules/structure.md`.

- **Modular, split on reasonable borders**: no big modules. A file or folder doing two jobs gets split.
- **Colocation**: everything that belongs to a chunk (component, page, hook, service) lives inside that chunk. A hook, helper, type or sub-component used by one chunk only lives in that chunk, e.g. `components/domain/a-card/{hooks/, utils.ts, types.ts, styles.module.css, ACard.tsrx, index.ts}`.
- **Shared levels are for shared code**: `hooks/`, `utils/`, `components/ui/` and `components/shared/` hold domain-agnostic or app-wide code used by two or more chunks. Promote code up when a second consumer appears; move it back down when it's down to one. The exceptions: `components/ui/` is a component library, its components stay there whatever the number of their consumers, and a domain-agnostic hook lives in `hooks/` from its first consumer. Domain code stays in its domain chunk (`.claude/rules/structure.md`), and imports form no cycles (`.claude/rules/frontend/conventions.md`).
- **Naming**: folders are kebab-case and named after their main file (`api-status/` → `ApiStatus.tsrx`); a page folder holds the page only; components never import a page (`.claude/rules/structure.md`).
- **Public interface**: import a chunk only through its `index.ts`, never its internal files.
- **Frontend layout** (`frontend/src/`): `app/`, `pages/<page>/` (the page only), `components/ui/<name>/` (presentational, a component library: no data fetching, no i18n), `components/shared/<name>/` (app-wide, may use hooks and i18n), `components/domain/<area>/` (feature parts), `hooks/<use-x>/`, `services/<area>/`, `utils/`, `i18n/` (FormatJS setup and messages), `styles/`.
- **Component folder**: `<Name>.tsrx`, `index.ts`, `types.ts`, plus `styles.module.css` when it styles anything of its own, `_specs_/<Name>.test.ts` and, when it has media files, `media/`. Props types never inline; components never share a stylesheet.
- **Tests**: unit tests in the chunk's `_specs_/` folder. Frontend E2E in `frontend/e2e/`. Backend tests in `backend/tests/`, Agent tests in `agent/tests/`.
- **Styling**: CSS Modules only. No Tailwind, no CSS-in-JS, no `style` props (oxlint enforces it).

## Tracking & Docs

- **Issue Tracker**: beans (`.beans/`, config `.beans.yml`, IDs `portfolio-xxxx`). See `docs/agents/issue-tracker.md`.
- **Triage Labels**: 5 canonical tags (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`), applied as bean tags. See `docs/agents/triage-labels.md`.
- **Domain Docs**: Single-context domain model in `CONTEXT.md`. Architecture decisions in `docs/adr/`. See `docs/agents/domain.md`.
