@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Install Node.js 22.12+ or 24+ from https://nodejs.org then run this again.
  pause
  exit /b 1
)
echo Keep Ollama running. Install the model first: ollama pull qwen2.5-coder:3b
echo Open http://127.0.0.1:3001 after the server starts.
node server/index.mjs
pause
