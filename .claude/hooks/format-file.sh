#!/usr/bin/env bash
# PostToolUse(Write|Edit): format the edited file with the project formatter for its location.
#   frontend/**  -> oxfmt (frontend/node_modules)
#   backend-ts/** -> oxfmt (backend-ts/node_modules)
#   backend/**/*.py -> ruff format (backend venv via uv)
#   agent/**/*.py -> ruff format (agent venv via uv)
# A formatter that fails exits 2, which shows its output to Claude.
set -uo pipefail
f="$(jq -r '.tool_response.filePath // .tool_input.file_path // empty')"
[[ -n "$f" && -f "$f" ]] || exit 0
root="${CLAUDE_PROJECT_DIR:-$(git rev-parse --show-toplevel)}"
run() {
  local out
  out="$("$@" 2>&1)" && return 0
  printf 'format-file.sh could not format %s:\n%s\n' "$f" "$out" >&2
  exit 2
}
case "$f" in
  "$root"/frontend/node_modules/*) exit 0 ;;
  "$root"/frontend/*.ts | "$root"/frontend/*.tsx | "$root"/frontend/*.tsrx | "$root"/frontend/*.mjs | \
  "$root"/frontend/*.js | "$root"/frontend/*.json | "$root"/frontend/*.css)
    cd "$root/frontend" && run node_modules/.bin/oxfmt --no-error-on-unmatched-pattern "$f" ;;
  "$root"/backend-ts/node_modules/*) exit 0 ;;
  "$root"/backend-ts/*.ts | "$root"/backend-ts/*.json | "$root"/backend-ts/*.jsonc)
    cd "$root/backend-ts" && run node_modules/.bin/oxfmt --no-error-on-unmatched-pattern "$f" ;;
  "$root"/backend/*.py)
    run uv run --directory "$root/backend" ruff format --force-exclude "$f" ;;
  "$root"/agent/*.py)
    run uv run --directory "$root/agent" ruff format --force-exclude "$f" ;;
esac
