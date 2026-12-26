---
# portfolio-xti9
title: 'Unit 8.3: Chat rate limit'
status: todo
type: task
priority: normal
tags:
    - ready-for-agent
created_at: 2026-12-24T12:29:09Z
updated_at: 2026-12-26T07:07:02Z
parent: portfolio-a028
blocked_by:
    - portfolio-vd9x
    - portfolio-xzno
    - portfolio-8ol7
---

## Parent

portfolio-a028 Unit 8: Deploy. Design: the Unit 7 section of `docs_src/specs/units.md`. Vocabulary: `CONTEXT.md`. ADRs 0006, 0007 and 0008.

## What to build

Floods of `/api/chat` are refused with the Durable Object limiter of portfolio-vd9x: 30 messages an hour per IP address and, for the whole site, 100 a day and 1,500 a calendar month. All answer `429` and say which limit was hit. The monthly limit keeps Model Armor inside its free 2 million tokens; check the number against the token use measured in Unit 7.5.

## Acceptance criteria

- [ ] The 31st message within an hour from one IP address gets `429` with `limit: "visitor"`; the 101st of a day and the 1,501st of a calendar month get `429` with `limit: "site"`
- [ ] A refused message never reaches the Agent; the limit is checked before the human check
- [ ] The IP address is hashed as in portfolio-vd9x and only timestamps are kept
- [ ] The chat shows the text for each limit
- [ ] Tests as in portfolio-vd9x
- [ ] scripts/verify.sh GREEN

## Blocked by

- portfolio-vd9x 
- portfolio-xzno Unit 7.6: `/api/chat` in the Worker
- portfolio-8ol7 Unit 7.8: A streamed Conversation

## Measured in 7.5

The limit of 1,500 messages a month holds: it leaves 1,333 of the free 2 million Model Armor tokens for each message.

- From `used_token_count` in Cloud Monitoring (2026-12-25): 4.8 characters a token for a 2,000-character English answer, 2.4 for a Russian one. A 200-character message takes 33 and 83 tokens.
- Six real messages, their repeated checks included: English 35 to 220 tokens (answers of 145 to 782 characters), Russian 50 to about 1,000 (91 to 1,084 characters). The English total of 370 is measured, the split and the Russian numbers are worked out from the characters sent.
- Worst case, a Russian answer of 2,000 characters: an estimated 2,500 tokens. 1,500 of those would be about 3.8 million, some $0.18 above the free allowance at $0.10 a million.
- A sync that checks every page takes about 31,000 tokens.

## Notes from 7.6

- One solved challenge starts any number of Conversations while it lives (5 minutes), and one from Contact works for Chat too. Accepting it once is portfolio-kpue.
