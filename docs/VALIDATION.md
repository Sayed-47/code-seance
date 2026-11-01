# Validation

Checked November 1, 2026, before the submission deadline.

## Application checks

- `npm test`: 10 tests passed, including backend integration tests with controlled Ollama-shaped responses and a React component test in jsdom.
- `npm run build`: TypeScript check and production build passed on Node 24.22.1.
- Chromium headless browser checks passed: all five built-in sample previews, rejection of custom input in sample mode, suggested-code expansion, report download with the correct source label, empty-input disabled state, and no browser JavaScript exceptions.
- Desktop layout and the full 390-pixel mobile layout were visually inspected. Decorative ghost orbits caused horizontal overflow at tablet width; clipping the hero artwork corrected it. Grid panels also allow long code lines to remain inside their panel. Final integration checks passed without horizontal overflow at 1440, 800, 390, and 320 pixels.
- The server's production build was used for the browser checks.

The component and fixture tests do not measure AI correctness.

## Actual local inference

Ollama 0.40.13 was run locally on a CPU with separately downloaded model weights. Requests passed through the application's actual `/api/explain` route. No response fixture was used for these records.

| Model / prompt | Example | Observed behavior |
| --- | --- | --- |
| Gemma 3 1B / initial prompt | Python mutable default | Missed the bug; proposed an incorrect empty-list change |
| Gemma 3 1B / initial prompt | Valid JavaScript greeting | Proposed a change that broke template interpolation |
| Qwen2.5-Coder 3B / initial prompt | Python mutable default | Produced a corrected snippet but a contradictory explanation and empty bug list |
| Qwen2.5-Coder 3B / final prompt | Python mutable default | Missed the bug, returned the original code |
| Qwen2.5-Coder 3B / final prompt | Valid JavaScript greeting | Returned no bugs and preserved the code; about 4.4 seconds |
| Qwen2.5-Coder 3B / final prompt | Go slice loop using <= | Identified the bounds error and changed <= to <; about 12.6 seconds |

Raw records are in `gemma3-1b-inference.json`, `qwen3b-initial-inference.json`, and `real-inference.json`. These are a few examples, not a benchmark or a guarantee. The model remains a fallible second opinion.

## Recorded demo

`demo.mp4` is a 57.2-second, silent screen recording of the actual local browser and model. It shows model settings, the Go example, real inference, the suggested fix, and report export. The measured inference in this recording took about 38.9 seconds while screen capture and video encoding were active; this differs from the earlier inference-only run. It is not a canned sample preview. The raw result is in `demo-inference.json` and its exported report is `demo-analysis-report.md`.

## Remaining limits

- No sandboxed execution or compiler/type-checker is applied to user snippets or generated fixes.
- No completeness or security guarantee is made about the model's code review.
- The application is intended for a local machine. It does not include public-service authentication or multi-user isolation.
- Windows startup instructions are supplied; the package was tested on Linux, not on a Windows machine.
- GitHub repository creation, video hosting, Figma sharing, and publishing the DEV post require the user's account access and are not completed by this package.
