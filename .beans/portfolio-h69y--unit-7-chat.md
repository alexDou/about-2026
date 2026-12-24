---
# portfolio-h69y
title: 'Unit 7: Chat'
status: todo
type: epic
priority: normal
created_at: 2026-11-06T20:27:21Z
updated_at: 2026-12-24T12:30:03Z
parent: portfolio-4ur0
blocked_by:
    - portfolio-324t
---

The Chat with me Panel: an Agent (Google ADK on Cloud Run) that answers Visitors about the Owner from its Knowledge, through `/api/chat` in the Worker. Design: the Unit 7 section of `docs_src/specs/units.md`. Vocabulary: `CONTEXT.md`. Decisions: ADR 0007 (Knowledge in a read-only SQLite file) and ADR 0008 (paid Gemini with prepaid credit). The answer policy drafted here during Unit 6 is replaced by the spec's "Answers".

## Checklist

- [x] Design settled with the Owner; spec, ADRs, glossary and stage beans written
- [ ] Every stage bean completed (7.0a to 7.N, the children of this epic)
- [ ] The spec's Definition of Done holds

Unit 8 takes over the chat's rate limit (portfolio-xti9) and the Agent's deploy (portfolio-vu20).
