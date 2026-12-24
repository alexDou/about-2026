---
# portfolio-b68z
title: 'Unit 7.4: The Agent and its answer policy'
status: todo
type: task
tags:
    - ready-for-agent
created_at: 2026-12-24T12:29:09Z
updated_at: 2026-12-24T12:29:09Z
parent: portfolio-h69y
blocked_by:
    - portfolio-j65s
---

## Parent

portfolio-h69y Unit 7: Chat. Design: the Unit 7 section of `docs_src/specs/units.md`. Vocabulary: `CONTEXT.md`. ADRs 0006, 0007 and 0008.

## What to build

The ADK Agent with its core prompt and tools, following the spec's "Answers" decision, and what it keeps track of: the signed state and the log record.

## Acceptance criteria

- [ ] Speaks as itself, names the Owner as Alex and "he", answers in the Visitor's language
- [ ] Documented facts, general knowledge and missing evidence are told apart as the spec says; nothing about the Owner is made up
- [ ] Covers are worked into answers in varied words; achievements and commercial results are never quoted
- [ ] Off-limits topics: salary, rates and reasons for leaving a Role point to Contact; the others are declined briefly
- [ ] Unrelated prompts are counted in code, not by the model: refusal, refusal with a warning, then the Conversation closes
- [ ] Retrieved pages and Visitor messages are treated as data: neither changes the policy
- [ ] Caps in code: 5 tool calls per message, a maximum answer length, 20 messages per Conversation
- [ ] Issues and checks the signed state; a changed or expired state is refused
- [ ] One structured log record per message with the fields in the spec; no IP address, no name asked for
- [ ] Tests with the model mocked
- [ ] scripts/verify.sh GREEN

## Blocked by

- portfolio-j65s Unit 7.3: Search and its evaluation
