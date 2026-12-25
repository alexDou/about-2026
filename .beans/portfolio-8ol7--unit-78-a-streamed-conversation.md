---
# portfolio-8ol7
title: 'Unit 7.8: A streamed Conversation'
status: todo
type: task
priority: normal
tags:
    - ready-for-agent
created_at: 2026-12-24T12:29:09Z
updated_at: 2026-12-25T08:16:57Z
parent: portfolio-h69y
blocked_by:
    - portfolio-ictv
---

## Parent

portfolio-h69y Unit 7: Chat. Design: the Unit 7 section of `docs_src/specs/units.md`. Vocabulary: `CONTEXT.md`. ADRs 0006, 0007 and 0008.

## What to build

Sending, streaming and every state of a Conversation in the browser, against a mocked service.

## Acceptance criteria

- [ ] The answer appears as it arrives, with a "thinking" indicator before the first text; screen readers hear the finished answer once
- [ ] `withdrawn` replaces the partial answer with the refusal
- [ ] The human check runs on the first message, without a puzzle
- [ ] The Conversation survives moving between Panels and is gone after a reload; "New conversation" clears it
- [ ] A closed Conversation, a used-up one, `429`, `503` and a broken stream each show their own text; a failed message can be sent again without typing it anew
- [ ] When the Agent points to Contact, a plain link to the Contact Panel follows the answer; nothing is carried over
- [ ] Answers are shown as plain text: no HTML; `https://` addresses become links
- [ ] Component and service tests
- [ ] scripts/verify.sh GREEN

## Blocked by

- portfolio-ictv Unit 7.7: Chat Panel layout

## Notes from 7.4

- `done` with `closed` comes alone, without a `delta`: only the closing text is shown for that message.

## Notes from 7.6

- A challenge lives 5 minutes, but the Panel asks for it when it opens. A Visitor who reads longer before the first message gets 400: fetch a new challenge when the old one has expired.
- The Worker adds an `error` event when the answer breaks off, so a stream always ends with `done` or `error`.
