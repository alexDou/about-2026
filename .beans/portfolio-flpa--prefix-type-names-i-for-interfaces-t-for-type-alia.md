---
# portfolio-flpa
title: 'Prefix type names: I for interfaces, T for type aliases'
status: todo
type: task
created_at: 2026-12-08T12:56:12Z
updated_at: 2026-12-08T12:56:12Z
parent: portfolio-vqi0
blocked_by:
    - portfolio-jukw
---

The frontend conventions (`.claude/rules/frontend/conventions.md`, Types) now ask for prefixed type names: an interface starts with `I` (`IUser`), a type alias with `T` (`TUser`). The code predates the rule: `frontend/src` has 205 type aliases, none prefixed, and no interfaces.

## Checklist

- [ ] Every type alias in `frontend/src`, `frontend/e2e` and `frontend/tools` renamed with the `T` prefix (props types included: `ApiStatusProps` → `TApiStatusProps`), with every import and use
- [ ] Interfaces, if any appear, carry the `I` prefix
- [ ] Rules and docs that name a renamed type updated (`.claude/rules/`, `docs/`, beans in progress)
- [ ] `scripts/verify.sh` GREEN, E2E green
