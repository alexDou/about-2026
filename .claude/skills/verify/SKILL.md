---
name: verify
description: Run the full end-of-task quality gate (frontend oxfmt/oxlint/import cycles/tsrs/vitest, backend-ts oxfmt/oxlint/tsc/vitest, backend and agent ruff/pytest, Opengrep security rules) and fix failures until green. Use at the end of every task that changed files, before reporting done or committing.
---

# Verify

Run the gate:

```bash
scripts/verify.sh
```

- Lanes: `frontend`, `backend-ts`, `backend`, `agent` and `opengrep` **in parallel**. Takes about 20 seconds. `opengrep` fails when the installed Opengrep is not the version pinned in `verify.sh`; its log prints the install command.
- Every step in a lane runs even if an earlier one fails; the summary lists each `✖` step. Full logs: `.verify/<lane>.log`.
- Green run writes `.verify/stamp` (working-tree fingerprint). The Claude Stop hook compares against it — any later edit outside `.beans/` makes the tree "unverified" again. A tree that is already green needs no second run.
- E2E is not in the gate. For UI-visible changes also run `pnpm --dir frontend e2e` and report its result separately.

## Fix loop

1. Read only the failing lane's log (`.verify/<lane>.log`), not all of them.
2. Formatting failures → apply the formatter, don't hand-edit:
   - `pnpm --dir frontend fmt`
   - `pnpm --dir backend-ts fmt`
   - `uv run --directory backend ruff format . && uv run --directory backend ruff check --fix .`
   - `uv run --directory agent ruff format . && uv run --directory agent ruff check --fix .`
3. Opengrep findings → fix the code, the finding's message says how. A false positive is fixed in the rule (with a new `# ok:` fixture), never with a `noopengrep` comment without the user's OK. See `.claude/rules/opengrep.md`.
4. Test/lint/typecheck failures → fix the root cause. Never weaken a test, add a blanket `# noqa`/`oxlint-disable`/`@ts-expect-error`, or loosen a linter config to get green without the user's OK.
5. Re-run the failing check alone until it passes, then `scripts/verify.sh` for `verify: GREEN`.
6. After 3 failed attempts at the same failure, stop: report its cause and the options.

## Reporting

- Report the final summary verbatim (PASS/FAIL per lane).
- If a failure is pre-existing and unrelated to this task (the failing file/test is not in `git diff`), say so explicitly and name it — never claim GREEN while any lane is FAIL.
