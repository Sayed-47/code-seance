# A 60–90 second walkthrough

Record the actual browser at http://127.0.0.1:3001 after starting Ollama and the app. Do not show private source code or account credentials.

1. Show the Code Séance page. Say: "This is a haunted code explainer. I designed the interface in Figma Make and implemented the local AI connection with Codex."
2. Open model settings. Show Ollama connected and the installed model name. Save settings with Local AI selected.
3. Select Go and click Load sample code. Explain that the <= condition eventually reaches an invalid slice index.
4. Click Summon Explanation and wait for the real result. Keep enough of the request visible to demonstrate that this is inference. You may trim a long wait, but identify the cut.
5. Show the model's explanation and suggested code. Say what it got right, and identify any incorrect or uncertain advice. Do not claim a fix is correct just because the model generated it.
6. Show the Local AI result label and measured time. Export the report if useful.
7. Close with: "The model runs through Ollama on my machine. The app never executes submitted code, and its AI suggestions still need review."

Use the real-inference records in docs/real-inference.json to discuss the actual tested behavior. A video using only Sample preview is not proof of a working AI feature.
