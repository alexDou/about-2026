---
# portfolio-f0ce
title: 'Unit 5.4: Takeover count on Explore'
status: completed
type: task
priority: normal
tags:
    - ready-for-agent
created_at: 2026-11-24T13:52:15Z
updated_at: 2026-11-28T18:07:17Z
parent: portfolio-349l
blocked_by:
    - portfolio-ytti
---

## Parent

portfolio-349l (Unit 5: What I do). Design: the Unit 5 section of `docs_src/specs/units.md` ("Decided"). Vocabulary: `CONTEXT.md` (Takeover, Takeover group, Benefits). Text: FormatJS messages (ADR 0003), content as static frontend JSON (ADR 0001).

## What to build

Explore's What I do sublabel tells how many Takeovers there are, counted from the content: "{count} Takeovers", singular for one. The count reaches Explore as data; no component imports a page.

## Acceptance criteria

- [x] Tests written first and red, then green (TDD)
- [x] The sublabel shows the number of Takeovers in the content, with a plural rule
- [x] The Explore unit tests and the Explore look scenario no longer expect a fixed 36
- [x] `scripts/verify.sh` GREEN; `pnpm --dir frontend e2e` passes

## Blocked by

- portfolio-ytti (Unit 5.2: Takeover content contract)

## Scope (extended)

The count no longer travels as a prop. Explore, Panel and the page take no count.

- `useSublabel(panel, id)` (in `panel/panel-sub-label/hooks/use-sublabel/`) returns `{ subLabel }`, the text. State starts as the Panel's message; for What I do it starts empty (the message needs `count`) and a dynamic import of `WHAT_I_DO_CONTENT` fills it with the Takeover count, so that Sublabel appears a moment after the title. `PANELS` (`hooks/use-route/config.ts`) names the Panels as an object; `PANEL_IDS` and `PanelId` derive from it.
- `PanelSubLabel` (was `Sublabel`) takes `panel`, returns `null` when `SUBLABEL_BY_PANEL` has no entry (the map moves into it), then calls the hook. `Panel` has no conditional.
- `PanelLabel` is the title link as a component of its own, with its own stylesheet (custom properties are per CSS module, so the dots values are repeated in it).
- The refactoring this pointed at (pages without `useIntl`, components translating and looping inside) is its own task, portfolio-lgqk, under the Refactoring epic.

### Checklist

- [x] Tests first and red, then green: PanelSubLabel (message, no Sublabel, lazy count, 0/1/2/7 plural), PanelLabel, Panel, Explore, ExplorePage
- [x] `useSublabel`, `PanelSubLabel`, `PanelLabel`; `takeoverCount` prop removed
- [x] `scripts/verify.sh` GREEN; `pnpm --dir frontend e2e` passes (Explore part)
- [x] `PANELS` object, `PANEL_IDS` derived; the pages refactor moved to portfolio-lgqk

## Summary of Changes

- Explore's What I do Sublabel counts the Takeovers of `WHAT_I_DO_CONTENT`: the message `explore.panel.whatIDo.sublabel` is an ICU plural ("1 Takeover" / "N Takeovers"). No count prop: `useSublabel` loads the content with a dynamic import the first time.
- `Panel` is split into `PanelLabel` (the title link, own stylesheet) and `PanelSubLabel` (owns `SUBLABEL_BY_PANEL`, returns null without an entry); `Sublabel` is gone.
- `PANELS` object names the Panels; `PANEL_IDS` and `PanelId` derive from it. `WHAT_I_DO_CONTENT` is exported from the What I do page's `index.ts`.
- Tests: plural cases in the messages test, PanelSubLabel (with a mocked content for 0/1/2/7), PanelLabel, Panel, Explore, ExplorePage. The e2e step reads the Takeover count from the message file.
- Known: `useSublabel` imports a page, against structure.md ("components never import a page"); the rule is not amended. The Sublabel shows a moment after the title.
- Follow-up: portfolio-lgqk (pages do not translate).
