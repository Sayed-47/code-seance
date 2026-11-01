# Code Séance

A haunted code explainer designed in Figma Make, implemented with React and a small Node backend, and powered by a local open-weight model through Ollama.

Paste JavaScript, TypeScript, Python, Go, or Rust. Summon an explanation of what it does, possible bugs, and a suggested fix. Submitted code is read as text and is never executed by the app.

The package includes a real-inference walkthrough in `docs/demo.mp4` and a DEV submission draft in `docs/DEV_SUBMISSION.md`.

![Code Séance showing a local AI explanation of a Go bounds error](docs/demo-still.png)

[Watch the 57-second local inference demo](docs/demo.mp4).

## Start here

You need **Node.js 22.12+ (or 24+)** and [Ollama](https://ollama.com/download). No paid API key is required.

1. Extract this archive and open a terminal in the project folder.
2. Install Qwen2.5-Coder 3B, the default coding model:

   ```sh
   ollama pull qwen2.5-coder:3b
   ```

   On Windows/macOS, keep the Ollama app running. On Linux, start its service or run `ollama serve` in a separate terminal if it is not already running.
3. Install and run the app:

   ```sh
   npm install
   npm run dev
   ```

4. Open **http://127.0.0.1:5173**. The header should report "Ollama ready". Click **Summon Explanation** to run real inference.

If Ollama was started after the app, open **Model settings → Check connection**. The model input offers installed models. You can select another local model you have already installed.

## Production build

```sh
npm run build
npm start
```

Open **http://127.0.0.1:3001**. The downloadable ZIP includes a prebuilt `dist/`, so it can run `npm start` directly after installing Node. The GitHub source checkout excludes `dist/`; run `npm ci && npm run build` before `npm start`. Ollama and the model are still required for real AI inference.

For offline use, install the dependencies and download the model beforehand. The app uses system fonts and has no remote analytics, fonts, or AI API calls. Downloading dependencies and model weights initially requires internet access.

## Sample previews

Model settings also provides **Sample preview**. Load a built-in example, then summon its hand-written explanation. Each of the five languages has its own sample. Custom snippets are rejected in this mode rather than paired with an unrelated canned response. Preview results and exported reports explicitly state that no AI inference took place.

Use **Local AI** for the actual challenge demo. Sample preview alone does not demonstrate an AI-powered project.

## Configuration

The default model is `qwen2.5-coder:3b`. Its quantized model download is about 1.9 GB. Allow additional RAM for inference and other applications. Code quality can vary: in validation it caught the Go bounds error and preserved a valid JavaScript function, but missed the Python mutable-default bug. A larger coding model may give better suggestions if your hardware supports it.

The backend accepts these optional environment variables:

| Variable | Default | Purpose |
| --- | --- | --- |
| `OLLAMA_URL` | `http://127.0.0.1:11434` | Ollama server, configured by the operator only |
| `OLLAMA_MODEL` | `qwen2.5-coder:3b` | Default shown by the health API and setup errors; choose it in the UI too |
| `API_PORT` | `3001` | Backend port; development proxy uses the same value |

The server binds to `127.0.0.1`. Keep it local. This version has no user authentication and is not a public hosted service. If you deliberately configure a remote `OLLAMA_URL`, submitted code is sent to that server.

## How it works

1. The browser sends the snippet, selected language, and model to `/api/explain` on the local backend.
2. The backend validates the language, model name, and 16,000-character input limit.
3. It calls Ollama's `/api/chat` with a separate system instruction and a JSON-encoded user message. A JSON schema constrains the output.
4. The backend validates the response before the UI renders it as text. Model-provided HTML is never executed.
5. The UI shows the model, measured elapsed time, and a copyable fix. **Export report** saves the current analysis, labeled with its actual source.

No source snippets or inference results are stored by the app. Only the selected model name is saved in browser local storage. Ollama's own storage/logging behavior is separate. Requests time out after two minutes, can be cancelled, and only one inference is accepted at a time. A missing model, unavailable Ollama, malformed response, or truncated completion produces an error instead of a fake success.

## Verify

```sh
npm test
npm run build
```

The automated backend tests use controlled Ollama fixtures and cover valid responses, malformed output, model-not-installed errors, offline behavior, input validation, cross-origin requests, timeout, and concurrency. Fixture tests are not evidence of model quality. See `docs/VALIDATION.md` for actual checks performed on this package.

## Project files

- `src/App.tsx`: Figma-designed interface, editor, settings, report export.
- `src/lib/explainer.ts`: client API adapter and labeled sample previews.
- `src/index.css`: responsive layout and reduced-motion styles.
- `server/core.mjs`: input validation, reviewer prompt, output schema.
- `server/index.mjs`: local API and production file server.
- `tests/server.test.mjs`: backend integration tests.
- `docs/DEV_SUBMISSION.md`: submission draft with clearly marked links to fill in.
- `docs/SUBMIT_CHECKLIST.md`: final steps for DEV and design evidence.

## Credits and licenses

The original UI was generated in Figma Make from the project concept. Codex assisted with the backend, frontend integration, tests, and documentation. React, Vite, Tailwind CSS, Node.js, and Ollama are third-party dependencies; their own licenses apply. Qwen2.5-Coder 3B is an open-weight model subject to its [Qwen research license](https://ollama.com/library/qwen2.5-coder:3b), not the application's MIT license. Gemma 3 was also evaluated; its separate [Gemma terms](https://ai.google.dev/gemma/terms) apply if you select it. The model weights are downloaded separately and are not included here.

Original application code is provided under the MIT license in `LICENSE`. Preserve the applicable upstream notices when redistributing dependencies.
