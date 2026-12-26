---
# portfolio-twpf
title: 'Unit 8.0: Measure on a throwaway Worker'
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

A throwaway Worker on Cloudflare's free `workers.dev` address that answers the open questions before anything is built on them. The Owner signs `wrangler` in to the Cloudflare account. The Worker is deleted afterwards.

## Acceptance criteria

- [ ] CPU time per request on Cloudflare, over at least 100 requests each: a challenge, a Contact request with a solved challenge, a chat message with a signed state, a passed-on stream
- [ ] `altcha` and Pydantic load; startup stays under the 1 second limit
- [ ] A Durable Object written in Python counts with SQL on the free plan
- [ ] A new version at 0% of the traffic can be reached with the version override header on the free plan, also with a Durable Object in the Worker
- [ ] Whether the Worker can sign in to Google without a stored key (federated credentials), on the free plan
- [ ] Results in this bean; the spec and ADR 0009 amended where an answer changes the design
- [ ] Over 10 ms: `COST` lowered and measured again; the numbers go to the Owner before any move to TypeScript

## Blocked by

- None (can start immediately)
