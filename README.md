# about-2026

Portfolio site representing my abilities.

| Part        | Stack |
|-------------|-------|
| `frontend/` | **Octane** SPA (React-style, compiled) · **TSRX** components (`.tsrx`) · TypeScript 7 checked by **tsrs** · **Rspack** bundler · Oxc for TS stripping + minify · CSS Modules · Vitest · Oxlint + Oxfmt via `@tsrx/oxc` · Playwright + Cucumber-js |
| `backend-ts/` | The API: a TypeScript Worker on Cloudflare (no framework) · zod · wrangler · Vitest in the Workers runtime · Oxlint + Oxfmt |
| `backend/`  | The same API as a Python Worker, kept but not deployed (Python 3.14) · Pydantic · uv + pywrangler · pytest · ruff |
| `agent/`    | The AI Agent behind Chat, for Cloud Run (Python 3.14) · Google ADK · Starlette · uv · pytest · ruff |

## Run

```sh
cd backend-ts && pnpm install && pnpm dev         # :8787, secrets: backend-ts/README.md
cd agent    && uv sync && uv run uvicorn --app-dir src --factory app.main:create_app --port 8788   # :8788, answers need a key: agent/README.md
cd frontend && pnpm install && pnpm dev          # Rspack dev server :5173, proxies /api -> :8787
```

`pnpm dev` and `pnpm preview` read two variables from `frontend/.env` (git-ignored) or from the shell. A build needs neither: in production the site and `/api` share one address.

```sh
# frontend/.env
API_URL=http://127.0.0.1:8787   # the backend the dev server proxies /api to
DEV_PORT=5173                   # the port the dev server listens on
```

## Check

```sh
cd frontend && pnpm check && pnpm e2e   # typecheck, lint, fmt, unit, cucumber
cd backend-ts && pnpm check             # typecheck, lint, fmt, unit
cd backend  && uv run ruff check . && uv run pytest
cd agent    && uv run ruff check . && uv run pytest
```

Styling rules: CSS Modules only (`*.module.css`). No Tailwind, no CSS-in-JS, no `style` props (Oxlint enforces the last one).

## Frontend layout

```
src/
  app/                 root component
  pages/<Page>/        route-level screens
  components/ui/       presentational building blocks (no data fetching)
  components/domain/   feature components (use hooks/services)
  hooks/<useX>/        reusable hooks
  services/<area>/     API clients, no UI
  styles/              global CSS (tokens)
```

Every component folder has `<Name>.tsrx`, `styles.module.css`, `types.ts`, `index.ts` (public exports), plus `<Name>.test.ts` when it has tests.
Components are TSRX (`@{ }` bodies, `@if`/`@for`/`@switch`), see https://tsrx.dev/features.
Octane uses `class` (clsx-style arrays and objects are allowed) and native DOM events (`onInput` for typing). See https://octanejs.dev/docs/differences-from-react.
