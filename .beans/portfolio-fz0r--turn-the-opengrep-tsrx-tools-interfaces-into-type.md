---
# portfolio-fz0r
title: Turn the opengrep-tsrx tool's interfaces into type aliases
status: todo
type: task
created_at: 2026-12-08T14:15:09Z
updated_at: 2026-12-08T14:15:09Z
parent: portfolio-vqi0
---

The four interfaces in `frontend/tools/opengrep-tsrx.ts` (`IOffsetMapping`, `ITsrxFinding`, `IOpengrepResult`, `IOpengrepOutput`) extend nothing. The frontend conventions (`.claude/rules/frontend/conventions.md`, Types) prefer `type` over `interface` unless an existing interface is extended. Found in the review of portfolio-flpa, which gave them the `I` prefix.

## Checklist

- [ ] The four interfaces become type aliases with the `T` prefix (`TOffsetMapping`, `TTsrxFinding`, `TOpengrepResult`, `TOpengrepOutput`), with every import and use
- [ ] `scripts/verify.sh` GREEN
