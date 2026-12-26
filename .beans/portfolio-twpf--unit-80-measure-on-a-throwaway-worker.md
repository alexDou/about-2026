---
# portfolio-twpf
title: 'Unit 8.0: Measure on a throwaway Worker'
status: completed
type: task
priority: normal
tags:
    - ready-for-agent
created_at: 2026-12-26T07:07:01Z
updated_at: 2026-12-26T08:58:51Z
parent: portfolio-a028
---

## Parent

portfolio-a028 Unit 8: Deploy. Design: the Unit 8 section of `docs_src/specs/units.md`. Vocabulary: `CONTEXT.md`. ADRs 0005, 0006, 0008 and 0009.

## What to build

A throwaway Worker on Cloudflare's free `workers.dev` address that answers the open questions before anything is built on them. The Owner signs `wrangler` in to the Cloudflare account. The Worker is deleted afterwards.

## Acceptance criteria

- [x] CPU time per request on Cloudflare, over at least 100 requests each: a challenge, a Contact request with a solved challenge, a chat message with a signed state, a passed-on stream
- [x] `altcha` and Pydantic load; startup stays under the 1 second limit (they load; Python took 1.2 to 4.8 s, TypeScript takes 33 ms)
- [x] A Durable Object written in Python counts with SQL on the free plan
- [x] A new version at 0% of the traffic can be reached with the version override header on the free plan, also with a Durable Object in the Worker
- [x] Whether the Worker can sign in to Google without a stored key (federated credentials), on the free plan
- [x] Results in this bean; the spec and ADR 0009 amended where an answer changes the design
- [x] Over 10 ms: `COST` lowered and measured again; the numbers go to the Owner before any move to TypeScript

## Blocked by

- None (can start immediately)

## Results (2026-12-26)

Measured on the free plan with the real `src/`, a mailer that sends nothing and a stand-in Agent on a second Worker. CPU time from `wrangler tail`, duplicates removed. Cold starts are included.

| Request | n | median ms | p90 | p99 | over 10 ms |
| --- | --- | --- | --- | --- | --- |
| `GET /api/health` (the floor) | 168 | 6 | 25 | 68 | 29% |
| Contact challenge | 163 | 8 | 60 | 149 | 41% |
| Contact request, COST 2000 | 155 | 9 | 32 | 54 | 39% |
| Contact request, COST 500 | 142 | 8 | 38 | 113 | 36% |
| Chat message with a signed state (5 turns), short answer | 181 | 15 | 27 | 49 | 65% |
| Chat message, passed-on stream of 60 pieces over 3 s | 154 | 107 | 190 | 304 | 100% |
| The same stream, body handed on without Python reading it | 138 | 7 | 39 | 97 | 25% |
| Durable Object count: the Worker's part | 178 | 5 | 10 | 27 | 10% |
| Durable Object count: the object's part | 48 | 2 | 5 | 24 | 4% |

- Cloudflare ended none of the 3,049 logged invocations for CPU. The load was a few minutes long, so this does not show that lasting overruns are tolerated.
- COST makes no measurable difference: the time is Python's own, not the key derivation's.
- The stream costs about 2 ms for each piece Python touches (`relay`, `send_stream`). The frontend already ends an answer that stops without a last event as broken off.
- One chat stream stalled past 60 s at the client (see the side by side below).
- altcha and Pydantic load and work. The startup time reported at upload was 1635, 1159 and 4755 ms, over the documented 1 second, yet all three uploads were accepted and ran. Python Workers run their start at deploy and keep a snapshot of it.
- An upload takes about 3 minutes (853 modules, 2.1 MB gzipped).
- Durable Object in Python: delete, insert and count with SQL work on the free plan.
- A version at 0% is reached with `Cloudflare-Workers-Version-Overrides`, also with a Durable Object in the Worker; 30 of 30 plain requests stayed on the live version. The Durable Object itself runs the live version's code, so a check before going live does not cover a change inside the class. An override for a version outside the deployment is silently ignored: the check has to read the version from the answer (version metadata binding).
- Sign-in without a stored key: the free plan accepts a `federated_credentials` binding (beta since 2026-12-16) on a Python Worker, and Google's token service answered it. It refused only because the identity pool does not exist yet. For Cloud Run the binding takes `service_account` and `target_url`, and does not work with tag URLs.

## Python and TypeScript side by side (2026-12-26)

`backend-ts/` is a second server with the same routes, rules and order of checks; Python stays. Both ran on the free plan in the same minutes with the same requests. 20 of 20 comparison requests (accepted, refused, edge cases) got the same status and body from both.

| Request | Python median / p90 / p99 ms | over 10 ms | TypeScript median / p90 / p99 ms | over 10 ms |
| --- | --- | --- | --- | --- |
| Health | 4 / 20 / 57 | 18% | 0 / 0 / 1 | 0% |
| Challenge | 7 / 36 / 110 | 29% | 0 / 1 / 3 | 0% |
| Contact request | 7 / 18 / 51 | 28% | 1 / 4 / 7 | 0% |
| Chat, short answer | 11 / 34 / 106 | 54% | 2 / 5 / 14 | 4% |
| Chat, 8 pieces (sentence by sentence, as the Agent sends) | 26 / 51 / 145 | 100% | 4 / 7 / 14 | 2% |
| Chat, 60 pieces (worst case) | 126 / 200 / 294 | 100% | 20 / 32 / 43 | 95% |
| Durable Object count, the Worker's part | 6 / 15 / 36 | 23% | 0 / 1 / 2 | 0% |

- 100 to 152 logged requests per cell. `wrangler tail` drops part of the events. 0 means under 1 ms.
- Startup: 33 ms in TypeScript, 1154 ms in Python. Upload: 127 KB gzipped against 2.1 MB.
- The TypeScript server relays whole events and adds the closing `error` event, as Python does. The number of pieces was the only large cost left; passing the body on unread was measured in Python only (7 ms).
- Not in the TypeScript server: the sign-in to the Agent, tests, lint, a lane in the gate. Neither measurement includes the sign-in or a real email.
- Stalled streams appeared with both servers while the measuring machine's connection was busy, so the earlier stall is most likely the connection's.

Decided: the API goes on in TypeScript (ADR 0010, portfolio-u2uw); `backend/` stays, not deployed.

## Sign-in to Google without a stored key (2026-12-26)

It works on the free plan, tested in `my-portfolio-518714` with a temporary identity pool and a service account without rights.

- Access token: Google Storage named the service account in its answer (403, as it has no rights).
- ID token for Cloud Run (`target_url`): Google issued it, and the request went out. The address had no service behind it (404), so a private Cloud Run service accepting the token is checked in portfolio-vu20.
- A call took 0.4 to 1.1 s from start to finish, sign-in included. The CPU time was not measured.
- Settings: issuer `https://oidc.cloudflare.com/accounts/<account ID>/federated`, mapping `google.subject=assertion.sub`, condition `assertion.sub == 'worker:<Worker ID>' && assertion.execution == 'deployed'`, and `roles/iam.workloadIdentityUser` on the service account for that subject. Google applied the role only after about two minutes.
- The pool, the service account and all measuring Workers are deleted. The IAM, IAM Credentials and Security Token Service APIs stay on.

## Summary of Changes

Measured Python and TypeScript on throwaway Workers. The API goes on in TypeScript (ADR 0010, portfolio-u2uw), and the Worker signs in to the Agent without a stored key (ADR 0009). The Unit 8 spec holds the answers.
