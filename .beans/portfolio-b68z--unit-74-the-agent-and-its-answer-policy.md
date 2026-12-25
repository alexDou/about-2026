---
# portfolio-b68z
title: 'Unit 7.4: The Agent and its answer policy'
status: todo
type: task
priority: normal
tags:
    - ready-for-agent
created_at: 2026-12-24T12:29:09Z
updated_at: 2026-12-25T06:54:31Z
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
- [ ] Documented facts, inferred answers, general knowledge and missing evidence are told apart as the spec says; nothing about the Owner is made up
- [ ] A question about the Owner that the sources settle without stating the answer gets the conclusion and what it rests on, however it is worded; what the spec excludes is never inferred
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

## Notes from 7.3

- `create_tools(knowledge, embeddings)` in `agent/src/app/knowledge/tools.py` gives the two tools; `main.py` already loads the Knowledge.
- `search_knowledge` lets `EmbeddingError` escape when Gemini fails, so that nothing is answered without a search. The Agent has to end the message with `error`.
- For an unknown technology or company, search returns no pages, a message and `not_in_knowledge`. The Agent then says "I don't have that information in my knowledge base." and offers nothing similar. Asked about a known and an unknown one together, it answers the first and says this about the second.
- Two lines were needed in the trial instruction, or Kafka was sometimes denied: a page titled with a technology tells how well Alex knows it, and a Role's technologies are what he used there. The sentence above is only for when no page says anything about the question.
