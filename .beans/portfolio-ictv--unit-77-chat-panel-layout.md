---
# portfolio-ictv
title: 'Unit 7.7: Chat Panel layout'
status: completed
type: task
priority: normal
tags:
    - ready-for-agent
created_at: 2026-12-24T12:29:09Z
updated_at: 2026-12-25T12:43:09Z
parent: portfolio-h69y
blocked_by:
    - portfolio-tjdq
---

## Parent

portfolio-h69y Unit 7: Chat. Design: the Unit 7 section of `docs_src/specs/units.md`. Vocabulary: `CONTEXT.md`. ADRs 0006, 0007 and 0008.

## What to build

The Chat with me Panel's look and its state before the first message, against mocks: column, input, greeting, Starter questions, the new sublabel.

## Acceptance criteria

- [x] One centred column on the `#d1dcd9` surface, Visitor messages right, the Agent's left, the input fixed at the bottom; full width on a phone; existing fonts and palette only
- [x] The greeting is the page's subtitle, not a message, and names the AI, possible mistakes and the 30-day logs
- [x] Three different Starter questions, picked at random from the 20 in the spec, shown as small italic text links under the input; a click sends one; they disappear after the first message
- [x] An input named for assistive technology, without a visible label, at most 1,000 characters, with a counter near the limit; Enter sends, Shift+Enter adds a line
- [x] Explore's sublabel reads "AI agent that knows my work"
- [x] The offline note takes the chat's place while the backend is down
- [x] All texts are messages in `i18n/en/chat.json`
- [x] Usable by keyboard and screen reader
- [x] scripts/verify.sh GREEN

## Blocked by

- portfolio-tjdq Unit 7.0: Chat contracts

## Summary of Changes

- `components/domain/chat/chat-panel/`: the light surface with the messages, three random Starter questions and the input. A sent message is only added to the list; the backend and all other Conversation states come in 7.8.
- `pages/chat-with-me/content/` and `i18n/en/chat.json`: the greeting, the 20 Starter questions and the labels. Explore has the new sublabel.
- The Expanded panel page is as tall as its slot, so the chat can fill it.
- `shuffled` and `nearLimit` moved to `utils/`, each with a second consumer now. `ActionButton` has a Chat colour: light text on the About colour.
- `e2e/features/chat.feature` covers the layout, the keyboard, the counter and the offline note.

- On a phone each Starter question has its own line, without separators. A click on one moves the focus to the input.
- Two Covers in the Vault gained text the new questions need: working in a team, working with AI agents. The Agent knows them after the next sync.
- Left for 7.9: a rule in the answer policy for general "how to" questions, and the 20 new texts in the answer evaluation.
