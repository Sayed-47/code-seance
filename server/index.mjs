import http from "node:http"
import { readFile } from "node:fs/promises"
import { resolve, extname, sep } from "node:path"
import { pathToFileURL } from "node:url"
import {
  AppError,
  buildRequest,
  parseExplanation,
  validateInput,
} from "./core.mjs"

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".json": "application/json",
  ".woff2": "font/woff2",
}
export function createApp({
  ollamaUrl = process.env.OLLAMA_URL || "http://127.0.0.1:11434",
  defaultModel = process.env.OLLAMA_MODEL || "qwen2.5-coder:3b",
  fetchImpl = fetch,
  timeoutMs = 120000,
  distDir = resolve("dist"),
} = {}) {
  const upstream = new URL(ollamaUrl)
  if (!["http:", "https:"].includes(upstream.protocol))
    throw new Error("OLLAMA_URL must be HTTP or HTTPS.")
  let busy = false
  async function ollama(path, options, signal) {
    try {
      return await fetchImpl(new URL(path, upstream), { ...options, signal })
    } catch (error) {
      if (signal.aborted)
        throw new AppError(
          504,
          "The model took too long or the request was cancelled. Try a shorter snippet.",
        )
      throw new AppError(
        503,
        "Ollama is unavailable. Start Ollama, then run: ollama pull " +
          defaultModel,
      )
    }
  }
  return http.createServer(async (req, res) => {
    res.setHeader("X-Content-Type-Options", "nosniff")
    res.setHeader("Referrer-Policy", "no-referrer")
    res.setHeader("Cache-Control", "no-store")
    const json = (status, data) => {
      if (!res.destroyed) {
        res.writeHead(status, {
          "Content-Type": "application/json; charset=utf-8",
        })
        res.end(JSON.stringify(data))
      }
    }
    try {
      const pathname = new URL(req.url, "http://localhost").pathname
      if (pathname.startsWith("/api/")) {
        // The API is for this local app, not arbitrary browser origins.
        if (
          req.headers.origin &&
          req.headers.origin !== `http://${req.headers.host}` &&
          req.headers.origin !== `https://${req.headers.host}`
        )
          throw new AppError(403, "Open the app on its own local address.")
        if (pathname === "/api/health" && req.method === "GET") {
          try {
            const response = await ollama(
              "/api/tags",
              {},
              AbortSignal.timeout(4000),
            )
            if (!response.ok) throw new Error()
            const data = await response.json()
            const models = (Array.isArray(data.models) ? data.models : [])
              .map((m) => m.name)
              .filter((m) => typeof m === "string")
            return json(200, { connected: true, models, defaultModel })
          } catch {
            return json(200, {
              connected: false,
              models: [],
              defaultModel,
              message:
                "Start Ollama and install a model to enable real explanations.",
            })
          }
        }
        if (pathname !== "/api/explain")
          return json(404, { error: "Unknown API route." })
        if (req.method !== "POST")
          return json(405, { error: "Use POST for explanations." })
        if (!req.headers["content-type"]?.startsWith("application/json"))
          throw new AppError(415, "Send application/json.")
        const chunks = []
        let size = 0
        for await (const chunk of req) {
          size += chunk.length
          if (size > 100000)
            throw new AppError(
              413,
              "The request is too large. Use a shorter snippet.",
            )
          chunks.push(chunk)
        }
        let input
        try {
          input = JSON.parse(Buffer.concat(chunks).toString("utf8"))
        } catch {
          throw new AppError(400, "Invalid JSON request.")
        }
        input = validateInput(input)
        if (busy)
          throw new AppError(
            429,
            "A séance is already running. Please wait for it to finish.",
          )
        busy = true
        const abort = new AbortController()
        const timeout = setTimeout(() => abort.abort(), timeoutMs)
        const disconnect = () => {
          if (!res.writableEnded) abort.abort()
        }
        res.once("close", disconnect)
        const started = performance.now()
        try {
          const response = await ollama(
            "/api/chat",
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(buildRequest(input)),
            },
            abort.signal,
          )
          if (!response.ok) {
            if (response.status === 404)
              throw new AppError(
                404,
                `Model not installed. Run: ollama pull ${input.model}`,
              )
            throw new AppError(
              502,
              "Ollama could not complete the request. Check its terminal for details.",
            )
          }
          const envelope = await response.json()
          if (envelope.done_reason === "length")
            throw new AppError(
              502,
              "The model ran out of output space. Try a shorter snippet.",
            )
          const result = parseExplanation(envelope.message?.content)
          return json(200, {
            ...result,
            demo: false,
            meta: {
              model:
                typeof envelope.model === "string"
                  ? envelope.model
                  : input.model,
              durationMs: Math.round(performance.now() - started),
              outputTokens: Number.isFinite(envelope.eval_count)
                ? envelope.eval_count
                : null,
            },
          })
        } finally {
          busy = false
          clearTimeout(timeout)
          res.off("close", disconnect)
        }
      }
      if (req.method !== "GET" && req.method !== "HEAD")
        return json(405, { error: "Method not allowed." })
      let target
      try {
        target = resolve(
          distDir,
          "." + decodeURIComponent(pathname === "/" ? "/index.html" : pathname),
        )
      } catch {
        throw new AppError(400, "Invalid path.")
      }
      if (!target.startsWith(distDir + sep))
        throw new AppError(403, "Invalid path.")
      let content
      try {
        content = await readFile(target)
      } catch {
        throw new AppError(404, "File not found. Run npm run build first.")
      }
      res.writeHead(200, {
        "Content-Type": MIME[extname(target)] || "application/octet-stream",
      })
      res.end(req.method === "HEAD" ? undefined : content)
    } catch (error) {
      json(error instanceof AppError ? error.status : 500, {
        error:
          error instanceof AppError
            ? error.message
            : "The request could not be completed. Please try again.",
      })
    }
  })
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  const port = Number(process.env.API_PORT || process.env.PORT || 3001)
  const app = createApp()
  app.listen(port, "127.0.0.1", () =>
    console.log(`Code Séance: http://127.0.0.1:${port}`),
  )
  app.on("error", (error) => {
    console.error(error.message)
    process.exitCode = 1
  })
}
