#!/usr/bin/env bash
set -euo pipefail
export XDG_RUNTIME_DIR=/home/haodev/ownword/.cache/agent-browser
export AGENT_BROWSER_SESSION=review-fixes-20261212-r5-retest
exec agent-browser --session "$AGENT_BROWSER_SESSION" --executable-path /home/haodev/.cache/puppeteer/chrome/linux-local/chrome-linux64/chrome "$@"
