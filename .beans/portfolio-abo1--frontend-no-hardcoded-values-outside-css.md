---
# portfolio-abo1
title: 'Frontend: no hardcoded values outside CSS'
status: completed
type: task
priority: normal
created_at: 2026-12-25T13:35:51Z
updated_at: 2026-12-25T13:39:06Z
parent: portfolio-vqi0
---

## Context

Owner request (2026-12-25): the frontend still holds hardcoded values, first of all the mode and the server address in `frontend/rspack.config.ts`. The whole frontend was checked.

Out of scope, agreed with the Owner: CSS values and class names.

## What to fix

- [x] `rspack.config.ts`: the mode compared with a named constant; the backend's address (`API_URL`) and the dev server's port (`DEV_PORT`) from the environment (`frontend/.env`), with a clear error when missing. Builds need neither
- [x] `/api`, and the paths under it (`/contact`, `/contact/challenge`, `/health`): one constant each in `services/api/config.ts`, used by the client, the dev proxy and the E2E stubs
- [x] JSON media type repeated in the API client: one constant
- [x] Keyboard keys (`Enter`, `Escape`) typed in four files: one `KEYS` constant
- [x] The LinkedIn address kept twice (About, Contact): one list of the Owner's profile addresses
- [x] The reduced-motion media query kept twice: one constant
- [x] `node_modules` in the two tools that walk folders: one constant
- [x] README: the environment variables and how to set them

## Left as they are

- HTML and SVG attributes (`type="button"`, `target="_blank"`) and the numbers of drawings: they are the markup itself.
- Literals the type checker already checks against a union (message ids, zod's issue codes).
- Expected values in unit tests: a test that reads the constant it checks proves nothing.

## Acceptance criteria

- [x] Tests first, red then green
- [x] `pnpm dev` proxies `/api` to `API_URL`; the production build works with no `.env`
- [x] `scripts/verify.sh` GREEN; E2E run

## Summary of Changes

- `rspack.config.ts`: a named production mode. `tools/dev-server.ts` reads `API_URL` and `DEV_PORT` and names the one that is missing or wrong. `rspack dev` and `rspack preview` load `frontend/.env` when there is one; variables from the shell win. A build reads neither.
- `services/api/config.ts` holds `API_PREFIX`, `JSON_TYPE` and every path; the client, the dev proxy and the E2E stubs (`e2e/support/api.ts`) use them.
- New shared constants: `utils/keys`, `utils/profile-urls`, `utils/reduced-motion`; `tools/config.ts` for the tools.
- README documents the variables. No committed example file: the project's deny rule covers `.env.*`.
- Checked: production build without the variables, `dev` and `preview` proxying to `API_URL`, E2E 163 passed and 2 skipped, `verify: GREEN`.
