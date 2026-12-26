---
# portfolio-u2uw
title: 'Unit 8.0b: The API in TypeScript'
status: completed
type: feature
priority: normal
tags:
    - ready-for-agent
created_at: 2026-12-26T08:36:20Z
updated_at: 2026-12-26T08:51:23Z
parent: portfolio-a028
blocking:
    - portfolio-kpue
---

## Parent

portfolio-a028 Unit 8: Deploy. Decided after the measurement in portfolio-twpf: the API goes on in TypeScript. Vocabulary: CONTEXT.md. ADRs 0005, 0006 and 0010.

## What to build

`backend-ts/` from the measuring version to the API the site uses: the same contract as `backend/`, written, linted, type-checked and tested to the standard of the rest of the repository. The Python `backend/` stays in the repository, unchanged.

## Acceptance criteria

- [x] Every route answers as in `backend/`: health, both challenges, Contact, Chat with its stream
- [x] One folder per area with its config, types, schemas and tests; only the entry reads the Worker's environment
- [x] oxlint with type-aware rules, no `if` without curly braces, no import cycles; oxfmt; strict type-check
- [x] Tests in the Workers runtime, ported from `backend/tests/` and covering the entry
- [x] The state is checked against the vector shared with the Agent
- [x] Opengrep rules with fixtures for the TypeScript handlers
- [x] A lane in `scripts/verify.sh` and the format hook
- [x] The frontend works with it in development; `pnpm --dir frontend e2e` passes
- [x] ADR 0010, the Unit 8 spec, AGENTS.md, README.md and `.claude/rules/` name the TypeScript API
- [x] scripts/verify.sh GREEN

## Not here

The sign-in to the Agent: it depends on the answer about keyless sign-in in portfolio-twpf and is built with it in portfolio-vu20.

## Notes

- Compared live with `backend/` on 20 requests: 19 the same. An accepted Contact request answers 204 here and 502 there, because the Python Worker cannot send email in development; wrangler stores the email of this one in a file.
- A Visitor who leaves stops the Agent when its next piece arrives. `relay` stops it at once, but in local `wrangler dev` the runtime reports the departure only at the next write; the Python Worker behaves the same.
- The 429 of the rate limits is not here yet; portfolio-vd9x adds it.
- Requests with broken UTF-8 or half a surrogate pair are refused, as in Python; Contact answers them 400 instead of 422.
- `@cloudflare/vitest-pool-workers` is retired; its successor `@cloudflare/vitest-plugin` is used.
- A route outside `/api` does not compile, so it has no Opengrep rule here.
- `pnpm --dir frontend e2e`: 164 of 166 scenarios passed, 2 skipped. It stubs the API; the dev proxy was checked separately (health and the chat challenge).

## Summary of Changes

- `backend-ts/`: the API as a TypeScript Worker, one folder per area (`human-check/`, `contact/`, `chat/`), a typed route table and a thin entry; 227 tests in the Workers runtime.
- oxlint (type-aware, `curly: all`, no import cycles), oxfmt and strict `tsc`; a `backend-ts` lane in the gate, the format hook, two Opengrep rules with fixtures.
- ADR 0010, the Unit 8 spec, the overview docs, the rules and skills, and the later beans name the TypeScript API. `backend/` is unchanged and not deployed.
