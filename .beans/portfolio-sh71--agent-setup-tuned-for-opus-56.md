---
# portfolio-sh71
title: Agent setup tuned for Opus 5.6
status: completed
type: task
priority: normal
created_at: 2026-12-25T06:07:40Z
updated_at: 2026-12-25T06:09:39Z
parent: portfolio-fg5a
---

Tune the Claude Code setup (`CLAUDE.md`, `AGENTS.md`, `.claude/`, the verify gate) for Opus 5.6: less always-loaded text, one source per rule, no contradictions, bounded checking.

## Decisions

- The bean workflow, the contract-first stages and "report your reading and wait" stay.
- Effort stays at the model's default (medium). No standing rule that routes work to Sonnet subagents. No fixed 50-line limit for `CLAUDE.md`.
- The Octane, TSRX, testing and `conventions.md` rules are not changed.
- The global `~/.claude` files and the untracked `humanizer` skill are not touched.

## Checklist

- [x] 1. Always-loaded rules said once, across `CLAUDE.md`, `AGENTS.md` and `structure.md`; about half the words
- [x] 2. Work with no bean: one answer everywhere (report it to the user)
- [x] 3. `beans prime` runs from a SessionStart hook
- [x] 4. Tests of what changed while working, the full gate once at the end; `.beans/` is outside the gate's fingerprint
- [x] 5. Source files are edited with Edit/Write; the format hook shows its failures
- [x] 6. Deny rules for reading `.env` files
- [x] 7. `code-reviewer`, `pr-toolkit`, `code-simplifier` and `feature-dev` cover `agent/`; stale wording gone; review findings are claims to check
- [x] 8. The `mattpocock-skills` plugin is off in this project; the project's own copies stay
- [x] 9. The MegaLinter and `fastapi` skills are removed
- [x] 10. Filler rules dropped; the AI provider line in `backend.md` corrected
- [x] 11. A limit of 3 attempts at the same failure, then report the cause and the options
- [x] Hooks and settings tested
- [x] `scripts/verify.sh` GREEN

## Summary of Changes

- `CLAUDE.md`, `AGENTS.md` and `structure.md` say each rule once: 2,490 → 1,440 words loaded in every session. The staged workflow has its full text in `docs_src/specs/units.md` only.
- Work with no bean is reported to the user first, in `CLAUDE.md` and `feature-dev`; `CLAUDE.md` wins over `beans prime`.
- Settings: `beans prime` in a SessionStart hook, `Read` denied for `.env` and `.env.*` files, the `mattpocock-skills` plugin off in this project. The deny rules cover the file tools and the file commands Claude Code recognises in Bash, not every script.
- The format hook shows a formatter's failure instead of hiding it. The gate's fingerprint leaves out `.beans/`, so ticking a bean after a green run needs no second run.
- Testing: only the affected tests while working, one full gate at the end, 3 attempts at the same failure at most.
- `code-reviewer`, `pr-toolkit`, `code-simplifier` and `feature-dev` cover `agent/`.
- `backend.md`: the Worker calls no AI model; Chat runs on the Agent (ADR 0008).
- Removed: the four MegaLinter skills (no configuration here) and the `fastapi` skill, which portfolio-7bix had added for later use (it stays in git history).
