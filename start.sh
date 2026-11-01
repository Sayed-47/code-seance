#!/usr/bin/env sh
set -eu
cd "$(dirname "$0")"
echo 'Keep Ollama running. Model setup: ollama pull qwen2.5-coder:3b'
echo 'Open http://127.0.0.1:3001 after the server starts.'
exec node server/index.mjs
