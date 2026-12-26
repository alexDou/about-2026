---
# portfolio-kpue
title: 'Unit 8.1: a solved ALTCHA payload is accepted once'
status: todo
type: task
priority: normal
tags:
    - ready-for-agent
created_at: 2026-11-22T06:08:31Z
updated_at: 2026-12-26T07:07:02Z
parent: portfolio-a028
blocked_by:
    - portfolio-twpf
---

Review of Unit 4 (2026-11-22): `backend/src/app/human_check.py` checks signature, expiry and solution only, so one solved payload can be replayed for CHALLENGE_LIFETIME (5 min) and each replay sends an email. COST 2000 and keyPrefix 00 make the proof of work cheap too.

## What to build

- [ ] Each challenge nonce is accepted once (a Durable Object table of used nonces; built first, the limiter of portfolio-vd9x follows it), in Contact and in Chat, and `human_check.py` says so
- [ ] COST and keyPrefix set from the measurements of portfolio-twpf
- [ ] Test: a payload used twice is rejected the second time
- [ ] The `HumanCheck` protocol docstring in `backend/src/app/dependencies.py` says `verify` "never raises", but `human_check.py` raises `ValueError` when `ALTCHA_HMAC_KEY` is empty or missing: make the docstring say so, or have the handlers answer a logged static error instead of an uncaught 500 (the Owner decides)
- [ ] scripts/verify.sh GREEN

## Notes from 7.6

- Chat uses the same human check, so one solved challenge also starts any number of Conversations while it lives, and one from Contact works for Chat too.
