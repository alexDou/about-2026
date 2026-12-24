"""Entry of the search evaluation: `uv run --env-file .env python src/evaluate_search.py`.

It embeds every question with Gemini, which costs a fraction of a cent.
"""

import os
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from app.knowledge.embeddings import EmbeddingError, GeminiEmbeddings
from app.knowledge.evaluation import QUESTIONS, Score, evaluate, read_questions
from app.knowledge.loader import KnowledgeUnavailableError, load_knowledge
from app.knowledge.search import MAX_RESULTS
from app.knowledge.store import LOCAL_FOLDER, LocalStore


def main() -> int:
    key = os.environ.get("GEMINI_API_KEY")
    if not key:
        print("evaluation failed: GEMINI_API_KEY is not set", file=sys.stderr)
        return 1
    questions = read_questions(QUESTIONS)
    texts = [question.question for question in questions]
    with tempfile.TemporaryDirectory() as folder, ThreadPoolExecutor(8) as pool:
        try:
            knowledge, metadata = load_knowledge(LocalStore(LOCAL_FOLDER), Path(folder))
            embeddings = GeminiEmbeddings(key)
            vectors = dict(zip(texts, pool.map(embeddings.embed_query, texts), strict=True))
        except (KnowledgeUnavailableError, EmbeddingError) as error:
            print(f"evaluation failed: {error}", file=sys.stderr)
            return 1
        report = evaluate(knowledge, questions, vectors.__getitem__)
    print(f"Vault commit {metadata.vault_commit}")
    print(f"right page among the first {MAX_RESULTS}, of {report.answered} (mean reciprocal rank):")
    for name in ("keywords", "vectors", "merged", "tool"):
        score: Score = getattr(report, name)
        print(f"  {name:8} {score.found} ({score.mean_reciprocal_rank:.2f})")
    print(f"  missed: {report.missed}")
    print(f"no answer, of {report.unanswered}: pages found for {report.wrongly_found}")
    print("passes" if report.passes else "does not pass")
    return 0 if report.passes else 1


if __name__ == "__main__":
    sys.exit(main())
