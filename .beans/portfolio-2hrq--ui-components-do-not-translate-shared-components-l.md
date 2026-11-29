---
# portfolio-2hrq
title: ui components do not translate; shared components level
status: in-progress
type: task
created_at: 2026-11-29T17:43:28Z
updated_at: 2026-11-29T17:43:28Z
parent: portfolio-vqi0
---

## Parent

portfolio-vqi0 (Refactoring). Follows portfolio-lgqk.

## What to build

`components/ui/` is a component library: a ui component knows nothing of the app's i18n. It takes plain text and never calls `useIntl`. Formatting happens in domain components and in a new `components/shared/` level (app-wide components that may use hooks and i18n but belong to no single domain).

- `DocumentTitle` moves to `components/shared/document-title/`.
- The Panel-title map moves to `hooks/use-route/config.ts`; Explore and `DocumentTitle` both import it.
- `components/shared/expanded-panel-header/ExpandedPanelHeader`: `title: MessageId`, optional `subtitle: MessageId`, `titleHidden`; formats them and renders a `<header>` with `Heading` and `Subtitle`. It takes the centred header styles from `contact-page__header`. All five Panel pages render it instead of `Heading`. `Heading` and `Subtitle` take `text: string`.
- `WalkingToggle`'s `labels` are strings; `ExpandAllSkills` formats them.
- `SocialLinks`' `Profile.label` is a string; `AboutTopCard` and `ContactPanel` format the labels.
- `AnimatedLogo`'s `label` is a string; `Landing` formats it.
- Rules: `frontend.md` (ui components are a component library, no i18n) and `structure.md` (the `shared/` level).

## Acceptance criteria

- [ ] Tests written first and red, then green (TDD)
- [ ] No file in `components/ui/` calls `useIntl` or imports from `i18n/`
- [ ] `components/shared/` holds `DocumentTitle` and `ExpandedPanelHeader`; the Panel pages render `ExpandedPanelHeader`
- [ ] One Panel-title map, in `hooks/use-route/config.ts`
- [ ] Rules updated; `scripts/verify.sh` GREEN; `pnpm --dir frontend e2e` passes
