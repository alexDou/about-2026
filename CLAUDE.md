# CLAUDE.md

@AGENTS.md

## Work comes from beans

A SessionStart hook runs `beans prime`. If its output is not in your context, run it before anything else. Where it differs from this file, this file wins.

- Every task is a bean, and its body is the spec: what to do, the acceptance criteria and the `- [ ]` checklist. Read it with `beans show --json <id>` before touching code. Do what it says, nothing more.
- Work that has no bean: search (`beans list --json -S "<keywords>"`). If nothing matches, report it to the user and wait; create a bean only once they agree.
- Progress lives in the bean, not in a todo list: set `in-progress` when you start, tick items as they're done, append findings and decisions to the body.
- Scope that grows beyond the bean becomes a new bean (`--blocked-by` or `--parent` as fits).
- Done = checklist ticked, `verify: GREEN`, `## Summary of Changes` appended, status `completed`, bean file committed with the code.
- `--body-append "a\n\nb"` stores a literal `\n`. Pipe multi-line text: `printf '## Notes\n\n...\n' | beans update <id> --body-append -`.

## Working with the user

- When a request can be read in ways that lead to different work, report your reading and wait for an answer. Base it on the code and the docs, not on assumptions.
- **Conversations with the Owner stay local.** Questionnaires, grilling notes and the Owner's answers live in git-ignored `docs_src/<area>/` (only `docs_src/specs/` is tracked). Specs, beans, code and commits carry results only: decisions and approved text, never quotes, round logs or pointers to the notes.
- What a subagent or a review reports is a claim: check it against the code before you act on it.

## Testing and the end-of-task gate

- While you work, run only the tests of what you changed. Run the full gate once, at the end. Don't repeat a check that passed unless its code changed.
- Every task that changes files ends with `/verify` (`scripts/verify.sh`). Don't say "done", complete a bean or commit before `verify: GREEN`. A Stop hook blocks ending a turn on an unverified tree; edits in `.beans/` don't count.
- After 3 failed attempts at the same failure, stop and report the cause and the options.
- A risky change (contract, stored data, a bug that is hard to reproduce) gets as many checks as it needs.
- Report failures that existed before your change by name.
- `pnpm --dir frontend e2e` (builds first; Cucumber + Playwright, not the Playwright runner) is outside the gate. Run it for UI-visible changes.

## Commands

- pnpm only, never npm/npx: `pnpm --dir frontend <script>`, `pnpm --dir backend-ts <script>`, `pnpm dlx`, `pnpm view`. Python: `uv run --directory backend ...`, `uv run --directory agent ...`.
- The frontend has no `tsc`: `pnpm --dir frontend typecheck` runs tsrs, whose `--runExternalCode` is mandatory for `.tsrx` files.
- Change source files with Edit or Write, not from the shell: only those run the format hook (oxfmt, ruff), and a shell edit does not load the area's rules from `.claude/rules/`.

## Git

- Commits: `type(scope): summary (portfolio-xxxx)`, with the bean ID. Scopes: frontend, backend, agent, logo, docs, agents. Tracker-only commits: `chore(tracker): <id> completed`.
- Branches: `type/slug` off `main`, e.g. `feat/projects-section`.
- Features start with the `feature-dev` skill, reviews use the `code-reviewer` subagent, PRs the `pr-toolkit` skill.
