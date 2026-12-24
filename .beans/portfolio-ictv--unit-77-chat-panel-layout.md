---
# portfolio-ictv
title: 'Unit 7.7: Chat Panel layout'
status: todo
type: task
tags:
    - ready-for-agent
created_at: 2026-12-24T12:29:09Z
updated_at: 2026-12-24T12:29:09Z
parent: portfolio-h69y
blocked_by:
    - portfolio-tjdq
---

## Parent

portfolio-h69y Unit 7: Chat. Design: the Unit 7 section of `docs_src/specs/units.md`. Vocabulary: `CONTEXT.md`. ADRs 0006, 0007 and 0008.

## What to build

The Chat with me Panel's look and its state before the first message, against mocks: column, input, greeting, Starter questions, the new sublabel.

## Acceptance criteria

- [ ] One centred column on the `#d1dcd9` surface, Visitor messages right, the Agent's left, the input fixed at the bottom; full width on a phone; existing fonts and palette only
- [ ] The greeting is always the first message and names the AI, possible mistakes and the 30-day logs
- [ ] Three different Starter questions, picked at random from the 20 in the spec; a click sends one; they disappear after the first message
- [ ] A labelled input, at most 1,000 characters, with a counter near the limit; Enter sends, Shift+Enter adds a line
- [ ] Explore's sublabel reads "AI agent that knows my work"
- [ ] The offline note takes the chat's place while the backend is down
- [ ] All texts are messages in `i18n/en/chat.json`
- [ ] Usable by keyboard and screen reader
- [ ] scripts/verify.sh GREEN

## Blocked by

- portfolio-tjdq Unit 7.0: Chat contracts
