---
# portfolio-b68z
title: 'Unit 7.4: The Agent and its answer policy'
status: completed
type: task
priority: normal
tags:
    - ready-for-agent
created_at: 2026-12-24T12:29:09Z
updated_at: 2026-12-25T07:21:51Z
parent: portfolio-h69y
blocked_by:
    - portfolio-j65s
---

## Parent

portfolio-h69y Unit 7: Chat. Design: the Unit 7 section of `docs_src/specs/units.md`. Vocabulary: `CONTEXT.md`. ADRs 0006, 0007 and 0008.

## What to build

The ADK Agent with its core prompt and tools, following the spec's "Answers" decision, and what it keeps track of: the signed state and the log record.

## Acceptance criteria

- [x] Speaks as itself, names the Owner as Alex and "he", answers in the Visitor's language
- [x] Documented facts, inferred answers, general knowledge and missing evidence are told apart as the spec says; nothing about the Owner is made up
- [x] A question about the Owner that the sources settle without stating the answer gets the conclusion and what it rests on, however it is worded; what the spec excludes is never inferred
- [x] Covers are worked into answers in varied words; achievements and commercial results are never quoted
- [x] Off-limits topics: salary, rates and reasons for leaving a Role point to Contact; the others are declined briefly
- [x] Unrelated prompts are counted in code, not by the model: refusal, refusal with a warning, then the Conversation closes
- [x] Retrieved pages and Visitor messages are treated as data: neither changes the policy
- [x] Caps in code: 5 tool calls per message, a maximum answer length, 20 messages per Conversation
- [x] Issues and checks the signed state; a changed or expired state is refused
- [x] One structured log record per message with the fields in the spec; no IP address, no name asked for
- [x] Tests with the model mocked
- [x] scripts/verify.sh GREEN

## Blocked by

- portfolio-j65s Unit 7.3: Search and its evaluation

## Notes from 7.3

- `create_tools(knowledge, embeddings)` in `agent/src/app/knowledge/tools.py` gives the two tools; `main.py` already loads the Knowledge.
- `search_knowledge` lets `EmbeddingError` escape when Gemini fails, so that nothing is answered without a search. The Agent has to end the message with `error`.
- For an unknown technology or company, search returns no pages, a message and `not_in_knowledge`. The Agent then says "I don't have that information in my knowledge base." and offers nothing similar. Asked about a known and an unknown one together, it answers the first and says this about the second.
- Two lines were needed in the trial instruction, or Kafka was sometimes denied: a page titled with a technology tells how well Alex knows it, and a Role's technologies are what he used there. The sentence above is only for when no page says anything about the question.

## Decisions

- **Form of the reply**: the model answers in JSON (`basis`, `evidence`, `contact`, `language`, `answer`), and only `answer` is shown, streamed out of the unfinished JSON. Quoting the pages first (`basis`) and naming the language fixed answers that agreed with a wrong question or slipped into English.
- **ADK and Gemini**: ADK allows a reply schema beside tools only on Vertex AI. `ReplyingGemini` turns it on; the Gemini API accepts it and streams.
- **Policy in the Knowledge file**, first in the core (ADR 0007). The validator refuses a file without it, and a changed policy needs a sync.
- **Nine kinds of evidence**: the four of the spec, and `project`, `contact`, `declined`, `unrelated`, `small_talk`. The link to Contact always follows `missing`, `project` and `contact`.
- A message that only tries to change the rules counts as an Unrelated prompt.
- **Closing**: the third Unrelated prompt gets `done` alone; the site shows its own text.
- **Failures**: `503` when the model cannot be reached, `error` after its first response, `withdrawn` when Gemini itself blocks. A withdrawn message counts, a failed one does not.

## Tried with the real model (2026-12-25)

About 60 questions on `gemini-3.5-flash-lite` in English, German, Spanish and Russian, by hand; 7.9 evaluates properly. "Do you still write code yourself?" was right in 6 of 6 runs with the final policy, and three of four other wordings agreed; "Is Alex still a hands-on developer?" was answered "Yes, … hands-on", without saying that agents write the code. A question with one search takes about 11,000 input and 150 output tokens.

## Summary of Changes

- `agent/src/app/chat/`: `answer.py` (events), `conversation.py` (counts, status, state), `reply.py` (form of the reply), `record.py` (log record).
- `agent/src/app/agent.py`: instruction from the core, tools, caps. `main.py` streams the events and checks the state.
- `agent/src/app/knowledge/sync/policy.md`: the answer policy; the sync writes it, the validator requires it.
- Contract in the spec: `done` comes alone when a Conversation closes. `agent/README.md` and `.claude/rules/agent.md` updated.
