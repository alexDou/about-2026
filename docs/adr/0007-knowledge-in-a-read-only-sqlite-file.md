# The Agent's Knowledge is a read-only SQLite file in a bucket

The Agent looks its Knowledge up in one SQLite file: page text, a keyword index (FTS5) and a vector index (`sqlite-vec`), their rankings merged with Reciprocal Rank Fusion. A sync builds the file from the Vault and the Panel content, validates it and publishes it to a Cloud Storage bucket. The Agent on Cloud Run downloads it at startup and never writes to it. A small fixed core (the answer policy, the main site facts, all Covers) is always in the prompt and comes from the same file.

ADR 0002 turned SQLite down because Cloud Run loses local files on restart. That is a problem for data written at runtime. This file is only read, so a new instance simply downloads it again.

## Considered Options

- All Knowledge in the prompt: it fits today (101 pages, about 62k tokens), but every question pays for all of it and the Vault keeps growing.
- Vector search only: weak on exact names such as "Kafka", and it gives no sign of a missing answer that keywords could confirm.
- Postgres with pgvector or a managed vector store: a server to run and pay for, for a few hundred chunks that only the sync writes.
- The file inside the Agent's container image: Agent and Knowledge always match and nothing can fail to download, but every Vault change means a deploy.

## Consequences

- Publishing is atomic: a new versioned file is uploaded and checked, then a small pointer moves to it. Rolling back moves the pointer back. The last three files are kept.
- The file carries a format version and the embedding model's name. The Agent refuses a file it does not understand and tries the previous one.
- A running instance keeps its file until it restarts.
- Vectors of two embedding models cannot be mixed: changing the model, its dimensions or the chunking rebuilds everything. Otherwise unchanged pages keep their vectors, matched by content hash.
- `sqlite-vec` is pre-1.0 and compares against every vector. The version is pinned and sits behind the search tool, so it can be replaced.
- Every synced page counts as publishable: a Visitor may get the Agent to repeat it. A page that must stay private is not synced.
