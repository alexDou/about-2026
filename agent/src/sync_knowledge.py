"""Entry of the Knowledge sync: `uv run --env-file .env python src/sync_knowledge.py --help`."""

import os
import sys

from app.knowledge.sync.command import main

if __name__ == "__main__":
    sys.exit(main(sys.argv[1:], os.environ))
