---
# portfolio-flpa
title: 'Prefix type names: I for interfaces, T for type aliases'
status: completed
type: task
priority: normal
created_at: 2026-12-08T12:56:12Z
updated_at: 2026-12-08T14:15:18Z
parent: portfolio-vqi0
blocked_by:
    - portfolio-jukw
---

The frontend conventions (`.claude/rules/frontend/conventions.md`, Types) now ask for prefixed type names: an interface starts with `I` (`IUser`), a type alias with `T` (`TUser`). The code predates the rule: `frontend/src` has 205 type aliases, none prefixed, and no interfaces.

## Checklist

- [x] Every type alias in `frontend/src`, `frontend/e2e` and `frontend/tools` renamed with the `T` prefix (props types included: `ApiStatusProps` → `TApiStatusProps`), with every import and use
- [x] Interfaces, if any appear, carry the `I` prefix
- [x] Rules and docs that name a renamed type updated (`.claude/rules/`, `docs/`, beans in progress)
- [x] `scripts/verify.sh` GREEN, E2E green

## Summary of Changes

- Every type alias in `frontend/src`, `frontend/e2e` and `frontend/tools` (214) carries the `T` prefix, with every import, re-export and use; the four interfaces in `tools/opengrep-tsrx.ts` carry the `I` prefix.
- Three interfaces keep their names: `Message` (`i18n/types.ts`, FormatJS), `IntrinsicElements` (`contact-form/altcha-widget.d.ts`, JSX) and `StaticDataRouteOption` (`hooks/use-route/types.ts`, TanStack Router) are declaration merges into library types and merge only under the library's own name.
- The `SkillGroup` and `SkillSubgroup` types are renamed in `pages/skills/content/` only: the components of the same name keep theirs. Domain terms in prose, test titles and UI text are unchanged; comments and test titles that name a type use the new name.
- Rules and docs follow: `structure.md` (`TApiHealth`), the `conventions.md` and `tsrx.md` examples (`TProps`, `TParentProps`, `TNameProps`), `docs_src/specs/units.md` (`TContactRequest`), portfolio-8x76 (`TErrorResponse`).
- Follow-up: portfolio-fz0r turns the four tool interfaces, which extend nothing, into `T` type aliases.
