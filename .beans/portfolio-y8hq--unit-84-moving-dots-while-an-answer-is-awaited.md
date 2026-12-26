---
# portfolio-y8hq
title: 'Unit 8.4: Moving dots while an answer is awaited'
status: completed
type: task
priority: normal
tags:
    - ready-for-agent
created_at: 2026-12-26T07:07:01Z
updated_at: 2026-12-26T10:32:27Z
parent: portfolio-a028
---

## Parent

portfolio-a028 Unit 8: Deploy. Design: the Unit 8 section of `docs_src/specs/units.md`. Vocabulary: `CONTEXT.md`. ADRs 0005, 0006, 0008 and 0009.

## What to build

Three moving dots replace the visible "Thinking…" in the chat until the answer starts. CSS only.

## Acceptance criteria

- [x] The dots show while an answer is awaited and go when its first words appear
- [x] A screen reader still hears "Thinking…"
- [x] Under reduced motion the dots stand still
- [x] Component test and E2E adapted
- [x] scripts/verify.sh GREEN

## Blocked by

- None (can start immediately)

## Summary of Changes

- `ThinkingDots` (`chat-panel/thinking-dots/`): three dots in the place of the visible "Thinking…", shown until the first words of the answer. They hop one after the other, in CSS only, and only when the Visitor accepts motion; otherwise they stand still.
- They are drawn by their borders, so they still show in forced colours. They are hidden from assistive technology: `AnswerAnnouncer` keeps announcing "Thinking…".
- Component test, stylesheet test and E2E adapted; a new E2E scenario covers reduced motion.
