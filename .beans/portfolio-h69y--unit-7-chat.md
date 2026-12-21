---
# portfolio-h69y
title: 'Unit 7: Chat'
status: draft
type: epic
priority: normal
created_at: 2026-11-06T20:27:21Z
updated_at: 2026-12-21T13:50:32Z
parent: portfolio-4ur0
blocked_by:
    - portfolio-324t
---

Chat with me Panel: Agent with Knowledge (Panel content, Vault, Interview) and Memory (Visitors + conversations), via backend /api/chat to Google's agent platform. Spec: docs_src/specs/units.md#unit-7-chat.

Open (all deferred): Agent voice and extrapolation, deflection, Visitor identity + consent, retention, Owner review of questions, hand-off to Contact, off-limits topics, Knowledge storage.


## Decided during Unit 6 (answer policy)

- Voice: the Agent talks about the matter, not about the Owner; where a reference is unavoidable it speaks as "I".
- A topic in the knowledge base, or one the portfolio names but the base does not cover: a brief answer (from the base, else from the model's training), a note that the exact implementation depends on the project, and an offer of one of the Owner's covers, picked by the Agent as fitting.
- Documentation-grade knowledge no cover touches: a brief answer and a note that documentation and the community cover the topic well.
- Questions that need a project's context to judge (e.g. "React or Svelte?"): no generated answer or approach; the Agent offers to explore it together and points to the Contact page.
- Site content: the Agent may use factual history from the site (education, work history) but never quotes achievements or commercial results.
- Prompts unrelated to the portfolio: the Owner leans towards blocking the chat. Settle here.
