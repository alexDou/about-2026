---
# portfolio-jukw
title: 'Refactor agent rules: all of .claude/rules/'
status: completed
type: task
priority: normal
created_at: 2026-12-08T09:08:04Z
updated_at: 2026-12-08T13:56:42Z
parent: portfolio-vqi0
---

Refactor the agent rules in `.claude/rules/`. `frontend.md` comes first: it is the largest rules file (140 lines, ~2,900 words; the other six are 20–109 lines) and has grown big, messy and too verbose through the bean-by-bean additions. Goal: rules that are short, well organised and say each thing once.

Scope and approach follow the Owner's instructions, given in this bean's session. Nothing is rewritten before they are given.

## Checklist

- [x] Owner's instructions for the refactor received and recorded here as decisions
- [x] `frontend.md` refactored per those decisions
- [x] Other rules files touched only where the decisions say so
- [x] No rule lost by accident: every removal or move is a recorded decision
- [x] Scope extended to every rules file, reviewed with the Owner file by file: `structure.md`, `frontend/app.md`, `frontend/oxc.md`, `frontend/tsrx.md` done; the rest deferred (below)

## Deferred

The Owner closed the bean here; it reopens when a need shows. Not reviewed yet: `testing.md`, `api-contract.md`, `backend.md`, `opengrep.md`, `frontend/octane.md`, `frontend/formatjs-intl.md`.
- [x] `scripts/verify.sh` GREEN

## Notes

- Found while reading: `frontend.md` names `hooks/useRoute/router.ts` and `hooks/useRoute/types.ts`; the folder is `hooks/use-route/`.


## Decisions

- `frontend.md` holds only portable frontend rules: conventions, code style, app structure. React rules stay; nothing tied to Octane, TSRX, the toolchain or this app.
- Octane gets its own rules file (enhanced `octane-docs.md` or a new one), referenced from `frontend.md`. TSRX gets its own file, Oxc its own, and so on per tool.
- App-specific rules (Explore's motion and the like) move to `app.md`.
- Rules that only restate what the model knows by default are dropped. Duplicates across the rules, `CLAUDE.md` and `AGENTS.md` are kept in one place.
- A Tool Wrapper skill (instructions plus `references/`, loaded on demand) is assessed for part of the content.

- The frontend rules live together in `.claude/rules/frontend/`: `conventions.md` (the portable rules, formerly `frontend.md`), `octane.md` (renamed from `octane-docs.md`), `tsrx.md`, `oxc.md`, `formatjs-intl.md` (the i18n library's rules, loaded under `src/i18n/`) and `app.md`.
- "Domain code stays in its domain" moves to `structure.md`; `CLAUDE.md` and `AGENTS.md` point to the new files.
- Tool Wrapper skill: assessed (fits the Octane and TSRX reference; the must-know traps stay path-loaded). Skipped for now.

- Dropped as default behaviour or no longer true: effects only sync with the outside and clean up; build small components; Strong mode as the reason `.tsx` components are refused (Strong mode is off); `useDebugValue`; server-only APIs; the scoped `<style>` blocks reference; the Strong mode section; the `@octanejs/i18next` port (not used).
- Dropped as duplicates: pnpm only and the tsrs command (`CLAUDE.md`); global tokens in `src/styles/` and reaching domain code through `index.ts` (`structure.md`); types that mirror the backend (`api-contract.md` loads for `services/`); the second `ui/` no-i18n statement; the Rspack/Vitest class-key export setting (config).
- Moved: TSRX syntax from both files → `tsrx.md`; signals mechanics and project Octane choices (`class`, dependency arrays, `react/hooks` off, `@octanejs/testing-library`) → `octane.md`; toolchain, `transpile: false`, `pnpm cycles` → `oxc.md`; message files → `formatjs-intl.md`; document title, routing, the state modules, Explore's motion, `view-transition-class` globals, E2E reduced motion → `app.md`; domain code → `structure.md`.
- Fixed: `hooks/useRoute/` paths → `hooks/use-route/`; typos.
- Size: `frontend.md` + `octane-docs.md` were ~4,630 words, the new folder is ~3,850 (`conventions.md` ~910); `formatjs-intl.md` loads only under `src/i18n/`.

- `conventions.md` stays decoupled: it points to no other rules file and names no framework, toolchain or app file. References go one way, from the specific files to it.

- Rules files in `frontend/` point to no other rules file; each loads by its own `paths`.
- Follow-ups: portfolio-flpa (type name prefixes), portfolio-8x76 (API bodies parsed with zod).

- `octane.md` and `tsrx.md` load for `ts`, `tsx` and `tsrx` files only: a CSS or `.mjs` tool edit needs neither.

- `app.md` keeps rules only: constraints and gotchas the code does not show. Descriptions of the code (route tree, module APIs, health module, entrance mechanics, focus, tokens, test file names) are dropped; the code is their source of truth.
- No rules file names another: the last pointers in `octane.md` (`tsrx.md`, `app.md`, `formatjs-intl.md`) are gone.

- `oxc.md` keeps rules only: no second transpiler; lint/format binaries from `@tsrx/oxc`; TS-source dependencies go into the loader include; no `erasableSyntaxOnly`; `import-cycles.ts` stays. What each config file and tool does is left to the configs.

- A rule stays only where the code, a config comment or the toolchain cannot carry it: a silent failure, a decision nothing enforces, or a default the model would get wrong. `oxc.md` stays as its five rules.
- `tsrx.md`: dropped the import extension (build and typecheck fail without it), the nested `@{ }` scope (unused, in the docs), no `return`/`break`/`continue` in blocks (a compile error), and the type-checking section (tsconfig, `CLAUDE.md` and the shim's own comment).

- `structure.md` stays one file. Fixed against the code and the other rules: `styles.module.css` only when a component styles anything of its own (six components and two pages have none); no per-chunk `fonts/` (fonts are global); a `types/` level for global types (as `conventions.md` asks); messages in `en/<area>.json`; the stale `explore/panel/sublabel/` example and the misplaced media line gone; no pointer to `backend.md`. `AGENTS.md` agrees on the stylesheet and the domain-agnostic hook exception.

## Summary of Changes

- The frontend rules moved into `.claude/rules/frontend/`: `conventions.md` (portable React conventions, formerly `frontend.md`), `octane.md` (formerly `octane-docs.md`), `tsrx.md`, `oxc.md`, `formatjs-intl.md` (loads under `src/i18n/` only) and `app.md`. `octane.md` and `tsrx.md` load for `ts`/`tsx`/`tsrx` files only.
- Every rules file keeps rules only: what the code, its configs or the toolchain already carry is dropped, as are duplicates and instructions the model follows by default. No rules file points to another.
- `app.md` went from ~960 to ~400 words, `tsrx.md` from ~310 to ~190, `oxc.md` to five rules; `conventions.md` was rewritten by the Owner.
- `structure.md` fixed against the code: optional `styles.module.css`, no per-chunk `fonts/`, a `types/` level, accurate message paths, a stale example removed, domain code rule moved in. `CLAUDE.md` and `AGENTS.md` point to the new files and agree with `structure.md`.
- Follow-ups: portfolio-flpa (type name prefixes) and portfolio-8x76 (API error bodies typed by contract).
- Not reviewed yet, left for a reopening: `testing.md`, `api-contract.md`, `backend.md`, `opengrep.md`, `octane.md`, `formatjs-intl.md`.
