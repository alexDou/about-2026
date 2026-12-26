---
# portfolio-kpue
title: 'Unit 8.1: a solved ALTCHA payload is accepted once'
status: todo
type: task
priority: normal
tags:
    - ready-for-agent
created_at: 2026-11-22T06:08:31Z
updated_at: 2026-12-26T08:44:05Z
parent: portfolio-a028
blocked_by:
    - portfolio-twpf
    - portfolio-u2uw
---

Review of Unit 4 (2026-11-22): `backend-ts/src/app/human-check/human-check.ts` checks signature, expiry and solution only, so one solved payload can be replayed for CHALLENGE_LIFETIME (5 min) and each replay sends an email. COST 2000 and keyPrefix 00 make the proof of work cheap too.

## What to build

- [ ] Each challenge nonce is accepted once (a Durable Object table of used nonces; built first, the limiter of portfolio-vd9x follows it), in Contact and in Chat, and the `THumanCheck` type says so
- [ ] COST and keyPrefix set from the measurements of portfolio-twpf
- [ ] Test: a payload used twice is rejected the second time
- [ ] An empty or missing `ALTCHA_HMAC_KEY` makes the human check throw, so its routes answer an uncaught 500: keep that, or answer a logged static error (the Owner decides)
- [ ] scripts/verify.sh GREEN

## Notes from 7.6

- Chat uses the same human check, so one solved challenge also starts any number of Conversations while it lives, and one from Contact works for Chat too.
