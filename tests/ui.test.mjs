import test from "node:test"
import assert from "node:assert/strict"
import { JSDOM } from "jsdom"
import ts from "typescript"
import { mkdtemp, readFile, writeFile, rm, mkdir } from "node:fs/promises"
import { resolve } from "node:path"
import { pathToFileURL } from "node:url"

// Component tests use a DOM simulator. They do not assert browser layout.
test("UI sample honesty, five languages, live result, settings and report export", async () => {
  await mkdir(".cache", { recursive: true })
  const tmp = await mkdtemp(resolve(".cache/ui-"))
  const transpile = (source) =>
    ts.transpileModule(source, {
      compilerOptions: {
        module: ts.ModuleKind.ESNext,
        target: ts.ScriptTarget.ES2022,
        jsx: ts.JsxEmit.ReactJSX,
      },
    }).outputText
  await writeFile(
    resolve(tmp, "explainer.mjs"),
    transpile(await readFile("src/lib/explainer.ts", "utf8")),
  )
  await writeFile(
    resolve(tmp, "App.mjs"),
    transpile(await readFile("src/App.tsx", "utf8")).replace(
      '"./lib/explainer"',
      '"./explainer.mjs"',
    ),
  )
  const dom = new JSDOM(
    '<!doctype html><html><body><div id="root"></div></body></html>',
    { url: "http://localhost:3001" },
  )
  globalThis.window = dom.window
  globalThis.document = dom.window.document
  globalThis.HTMLElement = dom.window.HTMLElement
  globalThis.localStorage = dom.window.localStorage
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  globalThis.requestAnimationFrame = (cb) => setTimeout(cb, 0)
  dom.window.HTMLDialogElement.prototype.showModal = function () {
    this.open = true
  }
  dom.window.HTMLDialogElement.prototype.close = function () {
    this.open = false
  }
  let exported = false
  dom.window.HTMLAnchorElement.prototype.click = function () {
    exported = this.download === "code-seance-report.md"
  }
  const originalFetch = globalThis.fetch
  const calls = []
  globalThis.fetch = async (url, options) => {
    if (url === "/api/health")
      return Response.json({
        connected: true,
        models: ["qwen2.5-coder:3b"],
        defaultModel: "qwen2.5-coder:3b",
      })
    calls.push(JSON.parse(options.body))
    return Response.json({
      summary: "Fixture: explains the custom code.",
      bugs: [],
      fix: "No change.",
      fixedCode: "console.log(1)",
      demo: false,
      meta: { model: "qwen2.5-coder:3b", durationMs: 1200, outputTokens: 20 },
    })
  }
  const React = await import("react")
  const { createRoot } = await import("react-dom/client")
  const { default: App } = await import(pathToFileURL(resolve(tmp, "App.mjs")))
  const root = createRoot(document.getElementById("root"))
  const click = async (label) => {
    const button = [...document.querySelectorAll("button")].find((b) =>
      b.textContent.includes(label),
    )
    assert.ok(button, `Missing button: ${label}`)
    await React.act(async () => {
      button.click()
    })
  }
  const setSelect = async (selector, value) =>
    React.act(async () => {
      const el = document.querySelector(selector)
      el.value = value
      el.dispatchEvent(new dom.window.Event("change", { bubbles: true }))
    })
  try {
    await React.act(async () => root.render(React.createElement(App)))
    assert.match(document.body.textContent, /Ollama ready/)
    await click("Ollama ready")
    await setSelect("dialog select", "demo")
    await click("Save settings")
    for (const language of [
      "JavaScript",
      "TypeScript",
      "Python",
      "Go",
      "Rust",
    ]) {
      await setSelect('select[aria-label="Code language"]', language)
      await click("Load sample code")
      await click("Summon Explanation")
      assert.match(
        document.querySelector(".result-badge").textContent,
        /Demo preview/,
      )
      assert.ok(
        document.querySelector(".explanation-section").textContent.length > 40,
      )
    }
    assert.equal(calls.length, 0)
    await click("View suggested code")
    assert.ok(document.querySelector(".fix-code"))
    await click("Export report")
    assert.equal(exported, true)
    // Native input updates exercise React's controlled textarea.
    const editor = document.querySelector("textarea")
    await React.act(async () => {
      Object.getOwnPropertyDescriptor(
        dom.window.HTMLTextAreaElement.prototype,
        "value",
      ).set.call(editor, "custom code")
      editor.dispatchEvent(new dom.window.Event("input", { bubbles: true }))
    })
    await click("Summon Explanation")
    assert.match(document.body.textContent, /Sample preview only supports/)
    await click("Open model settings")
    await setSelect("dialog select", "local")
    await click("Save settings")
    await click("Summon Explanation")
    assert.match(document.body.textContent, /Local AI result/)
    assert.match(document.body.textContent, /Fixture: explains/)
    assert.equal(calls.length, 1)
    assert.equal(calls[0].code, "custom code")
    assert.deepEqual(JSON.parse(localStorage.getItem("code-seance-model")), {
      model: "qwen2.5-coder:3b",
    })
    assert.equal(localStorage.length, 1)
  } finally {
    await React.act(async () => root.unmount())
    globalThis.fetch = originalFetch
    dom.window.close()
    await rm(tmp, { recursive: true, force: true })
  }
})
