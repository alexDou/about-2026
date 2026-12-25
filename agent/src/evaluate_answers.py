"""Entry of the answer evaluation: `uv run --env-file .env python src/evaluate_answers.py`.

It sends about 225 messages to Gemini, which costs credit (the summary says how much).
"""

import argparse
import asyncio
import os
import sys
import tempfile
from pathlib import Path

from app.agent import MODEL
from app.chat.evaluation import CASES, PRICES, Kind, evaluate, read_cases, report, summary
from app.knowledge.embeddings import GeminiEmbeddings
from app.knowledge.loader import KnowledgeUnavailableError, load_knowledge
from app.knowledge.store import LOCAL_FOLDER, LocalStore

REPORT = Path(__file__).parents[1] / ".evaluation"


def main() -> int:
    parser = argparse.ArgumentParser(description="Asks the Agent the questions of the evaluation.")
    parser.add_argument("--model", choices=PRICES, default=MODEL)
    parser.add_argument("--kind", choices=[*Kind], action="append", help="only these; repeatable")
    options = parser.parse_args()
    key = os.environ.get("GEMINI_API_KEY")
    if not key:
        print("evaluation failed: GEMINI_API_KEY is not set", file=sys.stderr)
        return 1
    cases = [case for case in read_cases(CASES) if case.kind in (options.kind or Kind)]
    with tempfile.TemporaryDirectory() as folder:
        try:
            knowledge, metadata = load_knowledge(LocalStore(LOCAL_FOLDER), Path(folder))
        except KnowledgeUnavailableError as error:
            print(f"evaluation failed: {error}", file=sys.stderr)
            return 1
        answers = asyncio.run(evaluate(cases, options.model, knowledge, GeminiEmbeddings(key)))
    print(f"Vault commit {metadata.vault_commit}")
    print(summary(answers, options.model))
    for answered in answers:
        if answered.problems:
            print(f"- {answered.question} {'; '.join(answered.problems)}")
    REPORT.mkdir(exist_ok=True)
    # Some kinds only: a report of its own, so that the full one stays.
    path = REPORT / f"{'-'.join([options.model, *(options.kind or [])])}.md"
    path.write_text(report(answers, options.model))
    print(f"Read the answers in {path}")
    return 1 if any(answered.problems for answered in answers) else 0


if __name__ == "__main__":
    sys.exit(main())
