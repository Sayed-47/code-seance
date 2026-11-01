import { useEffect, useRef, useState } from "react"
import {
  demoExplanations,
  checkHealth,
  type Health,
  explainCode,
  samples,
  type Explanation,
  type Language,
  type ModelConfig,
} from "./lib/explainer"

function Icon({
  name,
  size = 18,
  ...props
}: {
  name: string
  size?: number
  className?: string
}) {
  const paths: Record<string, React.ReactNode> = {
    code: (
      <>
        <path d="m8 7-5 5 5 5m8-10 5 5-5 5m-3-13-2 20" />
      </>
    ),
    spark: (
      <>
        <path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z" />
        <path d="m20 2 .7 1.3L22 4l-1.3.7L20 6l-.7-1.3L18 4l1.3-.7Z" />
      </>
    ),
    arrow: (
      <>
        <path d="M5 12h14m-5-5 5 5-5 5" />
      </>
    ),
    chevron: <path d="m8 10 4 4 4-4" />,
    check: <path d="m5 12 4 4L19 6" />,
    copy: (
      <>
        <rect x="8" y="8" width="12" height="13" rx="2" />
        <path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" />
      </>
    ),
    close: <path d="m6 6 12 12M6 18 18 6" />,
    terminal: (
      <>
        <path d="m5 6 5 5-5 5m8 1h6" />
      </>
    ),
    bug: (
      <>
        <path d="M8 9h8v6a4 4 0 0 1-8 0V9Zm2 0V7a2 2 0 0 1 4 0v2M4 10h4m8 0h4M4 15h4m8 0h4M6 21l3-3m9 3-3-3M12 10v8" />
      </>
    ),
    shield: (
      <>
        <path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6l8-3Z" />
        <path d="m8 12 3 3 5-6" />
      </>
    ),
    book: (
      <>
        <path d="M12 6v14M3 4c4-1 6 0 9 2 3-2 5-3 9-2v14c-4-1-6 0-9 2-3-2-5-3-9-2V4Z" />
      </>
    ),
    settings: (
      <>
        <path d="M4 7h16M4 17h16" />
        <circle cx="9" cy="7" r="3" />
        <circle cx="15" cy="17" r="3" />
      </>
    ),
    info: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 11v6m0-10v1" />
      </>
    ),
    loader: (
      <>
        <path d="M20 12a8 8 0 1 1-8-8" />
      </>
    ),
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {paths[name] || paths.spark}
    </svg>
  )
}

function Ghost({ small = false }: { small?: boolean }) {
  return (
    <svg
      viewBox="0 0 220 240"
      fill="none"
      aria-hidden="true"
      className={small ? "ghost-small" : "ghost"}
    >
      <defs>
        <linearGradient
          id={small ? "smallGhost" : "heroGhost"}
          x1="57"
          y1="34"
          x2="174"
          y2="212"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#e3d8ff" />
          <stop offset=".45" stopColor="#a58ae1" />
          <stop offset="1" stopColor="#6c4da6" />
        </linearGradient>
      </defs>
      <path
        d="M48 110c0-42 24-73 62-73s62 31 62 73v47c0 16 8 29 15 42-18 5-28-2-38-13-6 16-22 22-39 8-15 14-31 10-39-6-10 10-25 15-38 9 10-15 15-29 15-44v-43Z"
        fill={`url(#${small ? "smallGhost" : "heroGhost"})`}
        fillOpacity=".18"
        stroke="#b29adf"
        strokeOpacity=".7"
        strokeWidth="1.3"
      />
      <path
        d="M60 107c0-31 17-56 42-60"
        stroke="#dfd0ff"
        strokeOpacity=".45"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <ellipse cx="88" cy="111" rx="7" ry="11" fill="#d6c5f5" />
      <ellipse cx="133" cy="111" rx="7" ry="11" fill="#d6c5f5" />
      <path
        d="M102 135c5 5 11 5 16 0"
        stroke="#d6c5f5"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <ellipse
        cx="110"
        cy="220"
        rx="47"
        ry="5"
        fill="#a782ed"
        fillOpacity=".09"
      />
    </svg>
  )
}

function Highlight({ code }: { code: string }) {
  const regex =
    /(\/\/[^\n]*|#[^\n]*|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`[^`]*`|\b(?:function|const|let|return|for|if|of|new|def|in|print|fn|pub|package|import|func|var|int|main)\b|\b\d+\b|\b[A-Za-z_]\w*(?=\())/g
  return (
    <>
      {code.split(regex).map((part, index) => {
        const kind = /^(\/\/|#)/.test(part)
          ? "comment"
          : /^["'`]/.test(part)
            ? "string"
            : /^(function|const|let|return|for|if|of|new|def|in|fn|pub|package|import|func|var|int)$/.test(
                  part,
                )
              ? "keyword"
              : /^\d+$/.test(part)
                ? "number"
                : /^[A-Za-z_]\w*$/.test(part)
                  ? "function"
                  : ""
        return (
          <span className={kind ? `token-${kind}` : undefined} key={index}>
            {part}
          </span>
        )
      })}
    </>
  )
}

export default function App() {
  const [language, setLanguage] = useState<Language>("JavaScript")
  const [code, setCode] = useState(samples.JavaScript)
  const [result, setResult] = useState<Explanation | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [settings, setSettings] = useState(false)
  const [config, setConfig] = useState<ModelConfig>(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("code-seance-model") || "null",
      )
      if (saved && typeof saved.model === "string")
        return { mode: "local", model: saved.model }
    } catch {
      /* Settings storage is optional. Code is never stored. */
    }
    return { mode: "local", model: "qwen2.5-coder:3b" }
  })
  const [health, setHealth] = useState<Health | null>(null)
  const [checking, setChecking] = useState(false)
  async function refreshHealth() {
    setChecking(true)
    try {
      const status = await checkHealth()
      setHealth(status)
    } catch {
      setHealth({
        connected: false,
        models: [],
        defaultModel: "qwen2.5-coder:3b",
        message: "App backend unavailable. Run npm run dev.",
      })
    } finally {
      setChecking(false)
    }
  }
  useEffect(() => {
    void refreshHealth()
  }, [])
  useEffect(() => {
    try {
      localStorage.setItem(
        "code-seance-model",
        JSON.stringify({ model: config.model }),
      )
    } catch {
      /* optional */
    }
  }, [config.model])
  const [draft, setDraft] = useState(config)
  const [showFix, setShowFix] = useState(false)
  const [copied, setCopied] = useState(false)
  const [toast, setToast] = useState("")
  const controller = useRef<AbortController | null>(null)
  const highlight = useRef<HTMLPreElement>(null)
  const lineNumbers = useRef<HTMLDivElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const previousFocus = useRef<HTMLElement | null>(null)
  const currentCode = useRef(code)
  currentCode.current = code

  useEffect(() => () => controller.current?.abort(), [])
  useEffect(() => {
    if (!toast) return
    const timeout = setTimeout(() => setToast(""), 3000)
    return () => clearTimeout(timeout)
  }, [toast])
  useEffect(() => {
    if (settings) {
      previousFocus.current = (document.activeElement as HTMLElement)
      dialog.current?.showModal()
    } else {
      dialog.current?.close()
      previousFocus.current?.focus()
    }
  }, [settings])

  async function summon() {
    if (loading) return
    if (!code.trim()) {
      setError(
        "The spirits need something to read. Paste some code to get started.",
      )
      return
    }
    const submittedCode = code
    setLoading(true)
    setError("")
    setResult(null)
    setShowFix(false)
    controller.current = new AbortController()
    const timeout = setTimeout(() => controller.current?.abort(), 120000)
    try {
      const explanation = await explainCode(
        code,
        language,
        config,
        controller.current.signal,
      )
      if (currentCode.current === submittedCode) setResult(explanation)
    } catch (err) {
      setError(
        err instanceof Error && err.name === "AbortError"
          ? "The séance was interrupted or timed out. Try again when your model is ready."
          : err instanceof Error
            ? err.message
            : "Something went wrong. Please try again.",
      )
    } finally {
      clearTimeout(timeout)
      setLoading(false)
    }
  }
  function loadSample(nextLanguage = language) {
    setCode(samples[nextLanguage])
    setError("")
    setShowFix(false)
    setResult(config.mode === "demo" ? demoExplanations[nextLanguage] : null)
    setToast(`${nextLanguage} sample code loaded`)
  }
  function downloadReport() {
    if (!result) return
    const fence = "`".repeat(
      Math.max(
        3,
        ...[code, result.fixedCode].flatMap((text) =>
          (text.match(/`+/g) || []).map((run) => run.length + 1),
        ),
      ),
    )
    const report = [
      "# Code Séance report",
      "",
      `Source: ${
        result.demo
          ? "Built-in sample preview (no AI inference)"
          : "Local Ollama inference"
      }`,
      `Language: ${language}`,
      ...(result.meta
        ? [
            `Model: ${result.meta.model}`,
            `Duration: ${result.meta.durationMs} ms`,
            `Output tokens: ${result.meta.outputTokens ?? "unavailable"}`,
          ]
        : []),
      "",
      "## Submitted code",
      "",
      fence,
      code,
      fence,
      "",
      "## What it does",
      "",
      result.summary,
      "",
      "## Potential bugs",
      "",
      ...(result.bugs.length
        ? result.bugs.map((bug) => `- ${bug}`)
        : ["No bugs identified by the reviewer."]),
      "",
      "## Suggested fix",
      "",
      result.fix,
      "",
      "## Suggested code",
      "",
      fence,
      result.fixedCode,
      fence,
      "",
      "AI suggestions require review. Submitted code was not executed by this app.",
    ].join("\n")
    const url = URL.createObjectURL(
      new Blob([report], { type: "text/markdown;charset=utf-8" }),
    )
    const link = document.createElement("a")
    link.href = url
    link.download = "code-seance-report.md"
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  async function copyFix() {
    try {
      await navigator.clipboard.writeText(result?.fixedCode || "")
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setToast("Clipboard unavailable. Select the suggested code to copy it.")
    }
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <a className="brand" href="#" aria-label="Code Séance home">
          <span className="brand-mark">
            <Icon name="code" size={21} />
          </span>
          Code Séance<span className="beta">BETA</span>
        </a>
        <div className="header-right">
          <span className="header-note">
            A little supernatural understanding.
          </span>
          <button
            className="model-button"
            disabled={loading}
            onClick={() => {
              setDraft(config)
              setSettings(true)
            }}
          >
            <span
              className={`status-dot ${config.mode === "local" ? "local" : ""}`}
            />
            {config.mode === "demo"
              ? "Sample preview"
              : health?.connected
                ? "Ollama ready"
                : "Connect local AI"}
            <Icon name="chevron" size={14} />
          </button>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow">
              <span />
              LOCAL-FIRST. HUMAN-READABLE.
            </div>
            <h1>
              A little clarity.
              <br />
              <span>For your darkest code.</span>
            </h1>
            <p>
              Confusing code? Summon a second opinion.
              <br className="desktop-break" /> Uncover what it does, what haunts
              it, and how to fix it.
            </p>
            <div className="hero-tags">
              <span>
                <Icon name="shield" size={14} /> Private by design
              </span>
              <span className="tag-divider" />
              <span>
                <Icon name="terminal" size={14} /> Powered by local AI
              </span>
            </div>
          </div>
          <div className="hero-art">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="ghost-glow" />
            <span className="art-star star-one">+</span>
            <span className="art-star star-two">+</span>
            <span className="art-dot" />
            <span className="floating-code code-left">{"{ ? }"}</span>
            <Ghost />
            <span className="floating-code code-right">{"</>"}</span>
            <span className="art-caption">NO BUG TOO EERIE.</span>
          </div>
        </section>

        <section className="workspace" aria-label="Code explanation workspace">
          <div className="editor-panel panel">
            <div className="panel-heading">
              <div className="panel-title">
                <span className="section-number">01</span>
                <h2>The incantation</h2>
              </div>
              <span className="muted-label">Your code, demystified.</span>
            </div>
            <div className="editor-toolbar">
              <div className="file-label">
                <Icon name="code" size={16} />
                <span>
                  untitled.
                  {
                    {
                      JavaScript: "js",
                      TypeScript: "ts",
                      Python: "py",
                      Go: "go",
                      Rust: "rs",
                    }[language]
                  }
                </span>
                <span className="file-dot" />
              </div>
              <div className="language-wrap">
                <select
                  aria-label="Code language"
                  value={language}
                  disabled={loading}
                  onChange={(e) => {
                    const next = e.target.value as Language
                    setLanguage(next)
                    setResult(null)
                    setError("")
                  }}
                >
                  {Object.keys(samples).map((lang) => (
                    <option key={lang}>{lang}</option>
                  ))}
                </select>
                <Icon name="chevron" size={13} />
              </div>
            </div>
            <div className="code-editor">
              <div
                ref={lineNumbers}
                className="line-numbers"
                aria-hidden="true"
              >
                {code.split("\n").map((_, i) => (
                  <div key={i}>{i + 1}</div>
                ))}
              </div>
              <div className="code-surface">
                <pre ref={highlight} aria-hidden="true">
                  <Highlight code={code} />
                  {"\n"}
                </pre>
                <textarea
                  spellCheck={false}
                  maxLength={16000}
                  aria-label="Code to explain"
                  placeholder="// Paste your code here..."
                  value={code}
                  disabled={loading}
                  onChange={(e) => {
                    setCode(e.target.value)
                    setResult(null)
                    setError("")
                  }}
                  onScroll={(e) => {
                    if (highlight.current) {
                      highlight.current.scrollTop = e.currentTarget.scrollTop
                      highlight.current.scrollLeft = e.currentTarget.scrollLeft
                    }
                    if (lineNumbers.current)
                      lineNumbers.current.scrollTop = e.currentTarget.scrollTop
                  }}
                  onKeyDown={(e) => {
                    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                      e.preventDefault()
                      void summon()
                    }
                    if (e.key === "Tab" && !e.shiftKey) {
                      e.preventDefault()
                      const editor = e.currentTarget
                      const start = editor.selectionStart
                      const end = editor.selectionEnd
                      setCode(code.slice(0, start) + "  " + code.slice(end))
                      setResult(null)
                      requestAnimationFrame(() =>
                        editor.setSelectionRange(start + 2, start + 2),
                      )
                    }
                  }}
                />
              </div>
            </div>
            <div className="editor-bottom">
              <button
                className="text-button"
                disabled={loading}
                onClick={() => loadSample()}
              >
                <Icon name="code" size={15} /> Load sample code
              </button>
              <span>
                {code.split("\n").length} lines{" "}
                <span className="bottom-dot">·</span> {language}
              </span>
            </div>
            <div className="summon-area">
              <button
                className="summon-button"
                disabled={loading || !code.trim()}
                onClick={() => void summon()}
              >
                <Icon
                  name={loading ? "loader" : "spark"}
                  className={loading ? "spin" : ""}
                  size={18}
                />
                {loading ? "Consulting the spirits…" : "Summon Explanation"}
                {!loading && <Icon name="arrow" size={18} />}
              </button>
              <div className="summon-caption">
                <span>
                  {config.mode === "demo"
                    ? "Sample preview only · no AI inference"
                    : "Local inference · code is never executed"}
                </span>
                <span className="shortcut">⌘ / Ctrl + Enter</span>
              </div>
            </div>
          </div>

          <div className="results-panel panel" aria-busy={loading}>
            <div className="panel-heading">
              <div className="panel-title">
                <span className="section-number">02</span>
                <h2>The revelation</h2>
              </div>
              {result ? (
                <span
                  className={`result-badge ${result.demo ? "" : "live-badge"}`}
                >
                  <span />
                  {result.demo ? "Demo preview" : "Local AI result"}
                </span>
              ) : (
                <Icon name="spark" className="muted-icon" size={17} />
              )}
            </div>
            <div className="results-body" aria-live="polite">
              {loading ? (
                <div className="state-view">
                  <div className="loading-orb">
                    <Icon name="spark" size={29} />
                  </div>
                  <h3>A little otherworldly thinking…</h3>
                  <p>
                    {config.mode === "demo"
                      ? "Preparing a sample explanation."
                      : `Your local ${config.model} model is reading the code.`}
                  </p>
                  <div className="loading-track">
                    <span />
                  </div>
                  <button
                    className="text-button"
                    onClick={() => controller.current?.abort()}
                  >
                    Cancel séance
                  </button>
                </div>
              ) : error ? (
                <div className="state-view error-view">
                  <span className="state-icon">
                    <Icon name="bug" size={28} />
                  </span>
                  <h3>A disturbance in the connection.</h3>
                  <p>{error}</p>
                  <button
                    className="secondary-button"
                    onClick={() => void summon()}
                  >
                    Try again <Icon name="arrow" size={15} />
                  </button>
                  <button
                    className="text-button"
                    onClick={() => {
                      setDraft(config)
                      setSettings(true)
                    }}
                  >
                    Open model settings
                  </button>
                </div>
              ) : result ? (
                <>
                  <div className="explanation-section">
                    <div className="result-section-heading">
                      <span className="section-icon violet">
                        <Icon name="book" size={16} />
                      </span>
                      <h3>What It Does</h3>
                    </div>
                    <p>{result.summary}</p>
                  </div>
                  <div className="explanation-section">
                    <div className="result-section-heading">
                      <span className="section-icon amber">
                        <Icon name="bug" size={16} />
                      </span>
                      <h3>Potential Bugs</h3>
                      <span className="count-badge">
                        {result.bugs.length} found
                      </span>
                    </div>
                    {result.bugs.length ? (
                      <ul>
                        {result.bugs.map((bug, i) => (
                          <li key={i}>{bug}</li>
                        ))}
                      </ul>
                    ) : (
                      <p>
                        No potential bugs identified. Always review and test
                        your code.
                      </p>
                    )}
                  </div>
                  <div className="explanation-section last-section">
                    <div className="result-section-heading">
                      <span className="section-icon green">
                        <Icon name="code" size={16} />
                      </span>
                      <h3>Suggested Fix</h3>
                    </div>
                    <p>{result.fix}</p>
                    <button
                      className="view-fix"
                      onClick={() => setShowFix(!showFix)}
                    >
                      <Icon name="code" size={14} />
                      {showFix ? "Hide suggested code" : "View suggested code"}
                      <span className={showFix ? "rotate" : ""}>
                        <Icon name="chevron" size={14} />
                      </span>
                    </button>
                    {showFix && (
                      <div className="fix-code">
                        <button
                          aria-label="Copy suggested code"
                          title="Copy suggested code"
                          onClick={() => void copyFix()}
                        >
                          <Icon name={copied ? "check" : "copy"} size={15} />
                        </button>
                        <pre>
                          <Highlight code={result.fixedCode} />
                        </pre>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="state-view empty-view">
                  <Ghost small />
                  <h3>Something in your code?</h3>
                  <p>
                    Paste an incantation on the left, then summon a little
                    understanding.
                  </p>
                  <button
                    className="secondary-button"
                    onClick={() => {
                      setDraft(config)
                      setSettings(true)
                    }}
                  >
                    {health?.connected ? "Model settings" : "Set up local AI"}
                    <Icon name="arrow" size={15} />
                  </button>
                  <span className="empty-hint">
                    {health?.connected
                      ? `${health.models.length} installed model(s) detected.`
                      : "Install Ollama, then run: ollama pull qwen2.5-coder:3b"}
                  </span>
                </div>
              )}
            </div>
            {result && !loading && !error && (
              <div className="result-actions">
                <button className="text-button" onClick={downloadReport}>
                  Export report <Icon name="arrow" size={14} />
                </button>
              </div>
            )}
            {result && !loading && !error && (
              <div className="results-disclaimer">
                <Icon name="info" size={13} />
                <span>
                  {result.demo
                    ? "Built-in sample explanation. No AI inference was performed."
                    : `${result.meta?.model || config.model} · ${((result.meta?.durationMs || 0) / 1000).toFixed(1)}s · AI suggestions need review.`}
                </span>
              </div>
            )}
          </div>
        </section>

        <div className="workspace-footnote">
          <span>
            <Icon name="shield" size={15} />
            Code is sent only to the configured Ollama server. No execution.
          </span>
          <span>
            Less head-scratching. More{" "}
            <span className="footnote-highlight">aha.</span>
          </span>
        </div>
        <section className="bottom-note">
          <span className="little-spark">
            <Icon name="spark" size={16} />
          </span>
          <p>
            Not magic.{" "}
            <span>Just a fresh pair of (slightly spectral) eyes.</span>
          </p>
        </section>
      </main>
      <footer>
        <span className="footer-brand">
          Code Séance <span>·</span> Bring your code into the light.
        </span>
        <button
          className="text-button"
          disabled={loading}
          onClick={() => {
            setDraft(config)
            setSettings(true)
          }}
        >
          Model settings <Icon name="arrow" size={13} />
        </button>
      </footer>

      <dialog
        ref={dialog}
        className="settings-dialog"
        onCancel={() => setSettings(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setSettings(false)
        }}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault()
            setConfig({
              ...draft,
              model: draft.model.trim() || "qwen2.5-coder:3b",
            })
            setSettings(false)
            setResult(null)
            setError("")
            setToast(
              draft.mode === "demo"
                ? "Sample preview enabled — load a built-in example"
                : "Local model selected. Summon an explanation to run inference.",
            )
          }}
        >
          <div className="dialog-heading">
            <span className="section-icon violet">
              <Icon name="settings" />
            </span>
            <h2>Model settings</h2>
            <button
              type="button"
              className="icon-button"
              aria-label="Close settings"
              onClick={() => setSettings(false)}
            >
              <Icon name="close" />
            </button>
          </div>
          <p>
            Run a real open-weight model on your machine, or explore the clearly
            labeled sample previews.
          </p>
          <label>
            Explanation source
            <select
              value={draft.mode}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  mode: e.target.value as ModelConfig["mode"],
                })
              }
            >
              <option value="demo">
                Sample preview — built-in examples only
              </option>
              <option value="local">Local AI — Ollama</option>
            </select>
          </label>
          {draft.mode === "local" ? (
            <>
              <label>
                Installed model
                <input
                  required
                  value={draft.model}
                  onChange={(e) =>
                    setDraft({ ...draft, model: e.target.value })
                  }
                  placeholder="qwen2.5-coder:3b"
                  list="installed-models"
                  maxLength={128}
                />
              </label>
              <datalist id="installed-models">
                {health?.models.map((model) => (
                  <option key={model} value={model} />
                ))}
              </datalist>
              <div className="settings-help">
                <Icon name="info" size={16} />
                <div>
                  Install Ollama, then run{" "}
                  <code>ollama pull {draft.model || "qwen2.5-coder:3b"}</code>.
                  The local backend connects to Ollama. No browser CORS setup or
                  API key is needed.
                </div>
              </div>
              <div className="connection-status" role="status">
                <span>
                  {checking
                    ? "Checking Ollama…"
                    : health?.connected
                      ? `Ollama connected · ${health.models.length} model(s)`
                      : health?.message || "Ollama is not connected yet."}
                </span>
                <button
                  type="button"
                  className="text-button"
                  disabled={checking}
                  onClick={() => void refreshHealth()}
                >
                  Check connection
                </button>
              </div>
            </>
          ) : (
            <div className="settings-help">
              <Icon name="info" size={16} />
              <div>
                Sample preview shows hand-written explanations for each built-in
                language example. It cannot analyze custom code and never
                contacts an AI model.
              </div>
            </div>
          )}
          <button className="summon-button" type="submit">
            Save settings
            <Icon name="check" size={17} />
          </button>
        </form>
      </dialog>
      {toast && (
        <div className="toast" role="status">
          <Icon name="check" size={16} />
          {toast}
        </div>
      )}
    </div>
  )
}
