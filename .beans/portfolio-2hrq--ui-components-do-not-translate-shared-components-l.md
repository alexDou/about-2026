---
# portfolio-2hrq
title: ui components do not translate; shared components level
status: completed
type: task
priority: normal
created_at: 2026-11-29T17:43:28Z
updated_at: 2026-11-29T17:50:51Z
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

- [x] Tests written first and red, then green (TDD)
- [x] No file in `components/ui/` calls `useIntl` or imports from `i18n/`
- [x] `components/shared/` holds `DocumentTitle` and `ExpandedPanelHeader`; the Panel pages render `ExpandedPanelHeader`
- [x] One Panel-title map, in `hooks/use-route/config.ts`
- [x] Rules updated; `scripts/verify.sh` GREEN; `pnpm --dir frontend e2e` passes

## Summary of Changes

- `components/ui/` no longer touches i18n: `Heading` and `Subtitle` take `text`, `WalkingToggle` takes string `labels`, `AnimatedLogo` a string `label`, `SocialLinks` profiles with string labels. Their tests render without `intlWrapper`.
- New `components/shared/` level: `DocumentTitle` (moved from `ui/`) and `ExpandedPanelHeader` (`title`, `subtitle`, `titleHidden`; a centred `<header>` with `Heading` and `Subtitle`, styles taken from `contact-page__header`). All five Panel pages render `ExpandedPanelHeader`.
- Formatting moved to the renderers: `ExpandAllSkills` (toggle labels), `Landing` (logo label), `AboutTopCard` and `ContactPanel` (profile labels, each with its own profile type of message ids).
- `TITLE_BY_PANEL` moved from Explore's config to `hooks/use-route/config.ts`; Explore, `PanelLabel` and `DocumentTitle` import it.
- Rules: `frontend.md` (ui is a component library, no i18n), `structure.md` (the `shared/` level, ui may use domain-agnostic hooks only, the import direction between levels), `AGENTS.md` (layout and shared levels). `components/ui/` is exempt from the move-down rule: a ui component stays in `ui/` with one consumer (`structure.md`, `AGENTS.md`).
- `scripts/verify.sh` GREEN; `pnpm --dir frontend e2e` 133 passed, 2 skipped (Safari, deferred in portfolio-ii5o).
