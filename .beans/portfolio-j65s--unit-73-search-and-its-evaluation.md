---
# portfolio-j65s
title: 'Unit 7.3: Search and its evaluation'
status: completed
type: task
priority: normal
tags:
    - ready-for-agent
created_at: 2026-12-24T12:29:09Z
updated_at: 2026-12-24T16:51:43Z
parent: portfolio-h69y
blocked_by:
    - portfolio-9i99
---

## Parent

portfolio-h69y Unit 7: Chat. Design: the Unit 7 section of `docs_src/specs/units.md`. Vocabulary: `CONTEXT.md`. ADRs 0006, 0007 and 0008.

## What to build

The Agent's two read-only tools over the Knowledge file, `search_knowledge` and `read_page`, and the test set that says how well they find the right page.

## Acceptance criteria

- [x] `search_knowledge(query)` runs FTS5 and vector search, merges them with Reciprocal Rank Fusion, removes duplicate pages, and returns the best pages with their related titles; the same query and file always give the same order
- [x] Each result carries its vector distance and whether keywords matched; when both are weak the tool answers "nothing relevant found"
- [x] `read_page(id)` returns a whole page; both tools open the file read-only
- [x] At startup the file is loaded from the store and checked (hash, format version, embedding model); on failure the previous one is tried, and with none the Agent reports itself unavailable
- [x] An evaluation set of 30 to 50 questions with the pages they should find: exact names, meaning, German, Spanish and Russian, ambiguous ones, and ones with no answer
- [x] The evaluation compares keywords only, vectors only and merged, and sets the cut-off for "nothing relevant"; results in this bean
- [x] Starting bar: the expected page is among the first five for 90% of the questions, and every no-answer question finds nothing
- [x] scripts/verify.sh GREEN

## Blocked by

- portfolio-9i99 Unit 7.2: Knowledge sync

## Results (2026-12-24)

50 questions in `agent/evaluation/search.json`, 37 with a page to find and 13 without, on 231 pages (Vault commit 72d515c). Both bars are met.

| | Right page among the first five, of 37 | Mean reciprocal rank |
| --- | --- | --- |
| Keywords only | 21 | 0.47 |
| Vectors only | 35 | 0.92 |
| Merged | 35 | 0.83 |
| Merged, after the cut-off (what the tool answers) | 35 (95%) | 0.84 |

Questions without an answer: all 13 find nothing.

- **Relevant** means: the distance is at most 0.37, or the page contains every keyword of the query. Common words and verbs such as "know" are no keywords.
- **Unknown technologies and companies**: by distance, "Angular" (0.291) or "Oracle" (0.289) is as near to pages about similar technologies as real answers are to other questions. No cut-off meets both bars: at 0.28 nothing wrong is found, but only 24 of 37 right pages are. So `search_knowledge` also takes the technologies and companies the question names, and only pages that contain one count. The site and the Covers count at any distance; a note has to be near or have the name in its title.
- **The model fills them in reliably**: `gemini-3.5-flash-lite` named every technology and company in 64 questions, in four languages, and left the list empty for general questions except the single word "Agents". A parameter called `names` did worse: the model wrote "Alex" into it.
- **Answers, tried with a trial instruction and the core in the prompt**: seven questions, three times each. Angular, Ruby on Rails, Oracle, Salesforce and Go were always answered with "I don't have that information in my knowledge base.", Kafka and moving to Munich always with the right facts. The real instruction is 7.4's, its evaluation 7.9's.
- **Merging** finds no more pages than vectors alone on this set and puts the right one a little lower. It is what makes "fast-crew" and "Kennt Alex Rust?" findable.
- Missed: one question in English (doctors, politicians) and one in Spanish (videoconferencing, whose page is at 0.376).
- **How far to trust this**: the cut-off was set on the questions it is scored on. Five questions were added after the first look at the distances, and the relevance rules changed after the first results.

## Summary of Changes

- `agent/src/app/knowledge/search.py`: both rankings, Reciprocal Rank Fusion, the relevance rule and `read_page`. `common_words.py`: words that are no keywords.
- `tools.py`: `search_knowledge` and `read_page` for the model. 7.4 (portfolio-b68z) attaches them to the Agent.
- `loader.py`: loads and checks the live file at startup, falling back to earlier ones. Without any, `/chat` answers 503.
- `evaluation.py`, `agent/evaluation/search.json` and `agent/src/evaluate_search.py`: the evaluation.
- `store.py`: an unreadable file or pointer is reported like a missing one.
- The spec: the second parameter of `search_knowledge`, and what the Agent says when it has no information. `agent/README.md` and `.claude/rules/agent.md` describe search and its evaluation.
