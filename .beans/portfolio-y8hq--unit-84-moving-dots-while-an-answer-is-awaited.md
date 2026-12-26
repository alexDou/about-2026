---
# portfolio-y8hq
title: 'Unit 8.4: Moving dots while an answer is awaited'
status: todo
type: task
tags:
    - ready-for-agent
created_at: 2026-12-26T07:07:01Z
updated_at: 2026-12-26T07:07:01Z
parent: portfolio-a028
---

## Parent

portfolio-a028 Unit 8: Deploy. Design: the Unit 8 section of `docs_src/specs/units.md`. Vocabulary: `CONTEXT.md`. ADRs 0005, 0006, 0008 and 0009.

## What to build

Three moving dots replace the visible "Thinking…" in the chat until the answer starts. CSS only.

## Acceptance criteria

- [ ] The dots show while an answer is awaited and go when its first words appear
- [ ] A screen reader still hears "Thinking…"
- [ ] Under reduced motion the dots stand still
- [ ] Component test and E2E adapted
- [ ] scripts/verify.sh GREEN

## Blocked by

- None (can start immediately)
