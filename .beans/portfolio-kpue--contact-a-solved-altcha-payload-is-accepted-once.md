---
# portfolio-kpue
title: 'Unit 8.1: a solved ALTCHA payload is accepted once'
status: completed
type: task
priority: normal
tags:
    - ready-for-agent
created_at: 2026-11-22T06:08:31Z
updated_at: 2026-12-26T13:10:38Z
parent: portfolio-a028
blocked_by:
    - portfolio-twpf
    - portfolio-u2uw
---

Review of Unit 4 (2026-11-22): `backend-ts/src/app/human-check/human-check.ts` checks signature, expiry and solution only, so one solved payload can be replayed for CHALLENGE_LIFETIME (5 min) and each replay sends an email. COST 2000 and keyPrefix 00 make the proof of work cheap too.

## What to build

- [x] Each challenge nonce is accepted once (a Durable Object table of used nonces; built first, the limiter of portfolio-vd9x follows it), in Contact and in Chat, and the `THumanCheck` type says so
- [x] COST and keyPrefix set from the measurements of portfolio-twpf
- [x] Test: a payload used twice is rejected the second time
- [x] An empty or missing `ALTCHA_HMAC_KEY` makes the human check throw, so its routes answer an uncaught 500: keep that, or answer a logged static error (the Owner decides)
- [x] scripts/verify.sh GREEN

## Notes from 7.6

- Chat uses the same human check, so one solved challenge also starts any number of Conversations while it lives, and one from Contact works for Chat too.

## Decisions

- One Durable Object for the whole site (`UsedNonces`, SQL table `used_nonces`), so a challenge used in Contact is used up for Chat too. It checks the expiry itself, so a nonce it has already deleted cannot pass again.
- `COST` stays 2000 and `keyPrefix` stays `00`, now set explicitly: in portfolio-twpf a Contact request took 1 / 4 / 7 ms (median / p90 / p99), and the spec keeps the strength of the check. The call to the Durable Object is not in those numbers; measured apart, the Worker's part of one took 0 / 1 / 2 ms.
- The frontend needs no change: Contact and Chat take a new challenge for every attempt.

- An empty or missing `ALTCHA_HMAC_KEY` keeps throwing (an uncaught 500): it only happens when the deployment is misconfigured, and the error names the key in the logs.

## Summary of Changes

Each solved challenge is accepted once, for Contact and Chat together: `verify` uses up its nonce in the Durable Object `UsedNonces` (`backend-ts/src/app/human-check/used-nonces.ts`), and a second use gets the same 400 as any failed human check. Expired nonces are deleted when the next solved challenge comes in. `KEY_PREFIX` is explicit next to `COST`. The binding and its first migration (`v1`) are in `wrangler.jsonc`; portfolio-vd9x adds its class under a new tag.
