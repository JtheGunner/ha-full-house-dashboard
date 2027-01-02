#!/bin/bash
# Stands for gh in a trial. Of a pull request it keeps what it is told, and anything else is an error.
set -euo pipefail
case "$*" in
  "auth setup-git") ;;
  "api --method POST repos/{owner}/{repo}/pulls --input -")
    cat > "$FOLDER/trial/pull-request.json"
    echo '{"html_url":"https://example.com/trial"}'
    ;;
  *)
    echo "The trial does not know: gh $*" >&2
    exit 1
    ;;
esac
