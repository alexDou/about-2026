---
# portfolio-rg5l
title: 'Unit 5.5: Copy takeovers'
status: completed
type: task
priority: normal
tags:
    - ready-for-agent
created_at: 2026-11-24T13:52:15Z
updated_at: 2026-11-28T18:40:29Z
parent: portfolio-349l
blocked_by:
    - portfolio-ytti
---

## Parent

portfolio-349l (Unit 5: What I do). Design: the Unit 5 section of `docs_src/specs/units.md` ("Decided"). Vocabulary: `CONTEXT.md` (Takeover, Takeover group, Benefits). Text: FormatJS messages (ADR 0003), content as static frontend JSON (ADR 0001).

## What to build

The control row above the cards with Copy takeovers on the right (the left is kept for Shuffle), as on Skills. A click copies every Takeover as plain text, two spaces per level: group, title, description and a "Benefits:" line where there are Benefits; groups in copy order, cards in the order of the message file. The button shows "Copied" for a moment. It uses the global clipboard hook.

## Acceptance criteria

- [x] Tests written first and red, then green (TDD)
- [x] The copied text matches the format above, whatever order the cards are in on screen
- [x] "Copy takeovers" and "Copied" come from the messages
- [x] A refused clipboard shows no "Copied"
- [x] `scripts/verify.sh` GREEN

## Blocked by

- portfolio-ytti (Unit 5.2: Takeover content contract)

## Summary of Changes

- `components/domain/what-i-do/copy-takeovers/`: `CopyTakeovers` (button plus a `<output>` status region for "Copied", `useClipboard`, `COPIED_MS` 1500) and `buildTakeoversText` (pure: group, title one level in, description and "Benefits:" line two levels in; groups in the order given, each group's Takeovers in the order given, whatever the list order).
- `WhatIDoPage`: a header row under the heading with Copy takeovers on the right (the left stays free for Shuffle), fed by `WHAT_I_DO_CONTENT`.
- Messages: `what-i-do.copyTakeovers`, `what-i-do.copied`, and `what-i-do.copyBenefits` (the word "Benefits", translatable as Skills does with "Certified").
- `content.test.ts`: the three copy messages are the button's, not the content's, so the "content reads every message" check skips them.
- "Cards in the order of the message file" is read as the content contract's copy order (`TAKEOVER_IDS` / `WHAT_I_DO_CONTENT.takeovers`); the JSON file itself is alphabetical.
- The button is shared: `components/ui/copy-button/` (`CopyButton`: the button, the `<output>` status for the copied label, `useClipboard`, `COPIED_MS` 1500, the page's own colour by a `panel` kind). `CopySkills` and `CopyTakeovers` are now thin domain wrappers that build their text and pass labels from their messages; Skills' button stylesheet and config are gone, the clipboard and stylesheet tests moved to the shared button.
