---
# portfolio-8x76
title: Type API error bodies by their contract, no hand-written type guards
status: todo
type: task
priority: normal
created_at: 2026-12-08T12:56:12Z
updated_at: 2026-12-08T14:00:40Z
parent: portfolio-vqi0
---

An error body is typed where it is used, by the contract that the status names: the backend sends `{ detail }` with an error status and `{ detail, fields }` with the Contact `422`, and the contract tests on both sides lock those shapes (`.claude/rules/api-contract.md`). The code that reads a body trusts the contract instead of re-checking it field by field.

Today `services/api/client.ts` keeps the parsed error body as `unknown` (`ApiError.body`) and checks it with `isErrorResponse`; `services/api/contact.ts` checks the `422` body with `isFieldError` and `fieldErrors` (`typeof value !== "object" || value === null`, `Record<string, unknown>` casts, a filter on known error codes). A body that is not JSON (an HTML error page from a proxy) already fails `response.json()` and leaves no body; a `204` has none.

## Checklist

- [ ] Failing tests first: the Contact service returns the `422` body's fields as the contract types them; an error with no JSON body gives no detail and no fields
- [ ] The error body is typed by the contract where the status says what it is: one cast to the contract type (`TErrorResponse`, the `422` body type), no guards
- [ ] `isErrorResponse`, `isFieldError`, `fieldErrors` and the known-codes filter removed
- [ ] Contract tests on both sides still green
- [ ] `scripts/verify.sh` GREEN
