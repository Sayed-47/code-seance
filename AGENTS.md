# Code Séance

This project started as a Figma Make React export. The responsive visual design is in src/App.tsx and src/index.css. Preserve its style when making functional changes.

## Commands

- npm install
- npm run dev: Node backend at 127.0.0.1:3001 and Vite frontend at 127.0.0.1:5173
- npm run build: TypeScript check and Vite production build
- npm start: serve dist and API at 127.0.0.1:3001
- npm test: native Node backend tests using controlled Ollama fixtures

## AI integration

server/index.mjs calls a locally configured Ollama /api/chat endpoint. server/core.mjs owns validation, prompt, and output schema. The browser must not choose an upstream URL. Code is data; never execute submitted snippets. Keep AI results distinct from built-in sample previews. An inference error must never fall back silently to canned output.

Do not claim that fixtures prove model quality. Record any actual model validation separately. Keep snippets and responses out of server logs and persistent browser storage. The selected model name may be stored locally.
