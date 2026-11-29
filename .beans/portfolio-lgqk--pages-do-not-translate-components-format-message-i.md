---
# portfolio-lgqk
title: 'Pages do not translate: components format message ids and loop over lists'
status: in-progress
type: task
priority: normal
created_at: 2026-11-28T18:05:08Z
updated_at: 2026-11-29T16:41:34Z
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

## Decisions

- Components take a bare `MessageId` (as `Heading`'s `message`), not a `{ id }` descriptor.
- Already done before this bean: About, Chat with me, What I do. In scope: Contact, Landing, Skills.
- Document title: a `DocumentTitle` component in `components/ui/` takes a page key and sets the title through `useDocumentTitle`; it renders nothing. `index.html` keeps its static `<title>`. A rendered `<title>` was ruled out: Octane, like React 19, appends it after the static one, which keeps showing. Helmet (React 19 path renders `<title>` too, and needs ReactCompat) and Unhead (no Octane binding) were ruled out as well. Explore renders `DocumentTitle` too.
- Landing: `LandingPage` renders the domain component `Landing`, which uses `useRoute` and renders `DocumentTitle`, `AnimatedLogo` (`label: MessageId`) and `ApiStatus`.
- Skills: `SkillGroups` takes the groups, loops, holds the accordion and resets the visit; `ExpandAllSkills` reads the overviews signal and wraps `WalkingToggle` (`labels` of `MessageId`).
- Contact: `components/ui/subtitle/Subtitle` takes `message`.
- One bean for all three pages.
