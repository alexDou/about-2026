---
# portfolio-8ol7
title: 'Unit 7.8: A streamed Conversation'
status: completed
type: task
priority: normal
tags:
    - ready-for-agent
created_at: 2026-12-24T12:29:09Z
updated_at: 2026-12-25T13:25:56Z
parent: portfolio-h69y
blocked_by:
    - portfolio-ictv
---

## Parent

portfolio-h69y Unit 7: Chat. Design: the Unit 7 section of `docs_src/specs/units.md`. Vocabulary: `CONTEXT.md`. ADRs 0006, 0007 and 0008.

## What to build

Sending, streaming and every state of a Conversation in the browser, against a mocked service.

## Acceptance criteria

- [x] The answer appears as it arrives, with a "thinking" indicator before the first text; screen readers hear the finished answer once
- [x] `withdrawn` replaces the partial answer with the refusal
- [x] The human check runs on the first message, without a puzzle
- [x] The Conversation survives moving between Panels and is gone after a reload; "New conversation" clears it
- [x] A closed Conversation, a used-up one, `429`, `503` and a broken stream each show their own text; a failed message can be sent again without typing it anew
- [x] When the Agent points to Contact, a plain link to the Contact Panel follows the answer; nothing is carried over
- [x] Answers are shown as plain text: no HTML; `https://` addresses become links
- [x] Component and service tests
- [x] scripts/verify.sh GREEN

## Blocked by

- portfolio-ictv Unit 7.7: Chat Panel layout

## Notes from 7.4

- `done` with `closed` comes alone, without a `delta`: only the closing text is shown for that message.

## Notes from 7.6

- A challenge lives 5 minutes, but the Panel asks for it when it opens. A Visitor who reads longer before the first message gets 400: fetch a new challenge when the old one has expired.
- The Worker adds an `error` event when the answer breaks off, so a stream always ends with `done` or `error`.

## Summary of Changes

- `services/api`: `fetchChatChallenge` and `streamChatAnswer`, which reads the event stream and ends with `done`, `error` or one failure reason.
- `services/human-check`: solves the ALTCHA challenge without the widget, in workers.
- `chat/conversation`: the Conversation in a module signal, with pure state functions. It survives a Panel change and ends with a reload.
- `ChatPanel`: thinking line, streamed answer, refusal, notices with "Send again", "New conversation", link to Contact, `https://` links; one status region reads the finished answer.
- `ActionButton` has `disabled`; Send is off while the Agent answers.
- An expired Conversation: "Send again" starts a new one with the same message.
- E2E: `conversation.feature`, with the real solver in the production build and a stubbed Agent. A run against the real Agent belongs to the final stage.

- Sending a message scrolls to it; the CSS scroll anchor at the Conversation's end keeps a growing answer in view. The focus is never lost: every way to send and "New conversation" move it to the input, and the end of a Conversation moves it to "New conversation".
