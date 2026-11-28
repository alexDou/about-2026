---
# portfolio-lgqk
title: 'Pages do not translate: components format message ids and loop over lists'
status: todo
type: task
created_at: 2026-11-28T18:05:08Z
updated_at: 2026-11-28T18:05:08Z
parent: portfolio-vqi0
---

## Parent

portfolio-vqi0 (Refactoring). Came out of portfolio-f0ce (Unit 5.4), where Explore's Panel was split into `PanelLabel` and `PanelSubLabel` and its Sublabel moved into a hook.

## What to build

Pages stop translating: a page composes components and hands them data, and each component turns message ids into text itself.

- A page no longer calls `useIntl`. A component takes a message descriptor (`{ id }`) where it takes a text today (`Heading text={{ id: "explore.panel.skills.title" }}`) and formats it inside with `useIntl`. Labels, such as `WalkingToggle`'s, follow.
- A component that renders a list takes the list and loops inside: `<SkillGroup groups={SKILLS_CONTENT.groups} />` instead of a `@for` in the page.
- Applies to the pages that call `useIntl` today: About, Chat with me, Contact, Landing, Skills, What I do, and to every component they render that takes translated text or a list. Extent confirmed with the Owner at the start of the work; split by page if it grows.
- Rules to update with it: `.claude/rules/frontend.md` (pages do not translate) and the tests that pass formatted text.

## Acceptance criteria

- [ ] Tests written first and red, then green (TDD)
- [ ] No page calls `useIntl`
- [ ] Components that took formatted text take a message descriptor and format it inside
- [ ] Components that render a list take the list and loop inside
- [ ] Rules updated; `scripts/verify.sh` GREEN; `pnpm --dir frontend e2e` passes
