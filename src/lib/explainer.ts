export type Language = "JavaScript" | "TypeScript" | "Python" | "Go" | "Rust"
export type Explanation = {
  summary: string
  bugs: string[]
  fix: string
  fixedCode: string
  demo: boolean
  meta?: {
    model: string
    durationMs: number
    outputTokens: number | null
  }
}
export type ModelConfig = {
  mode: "demo" | "local"
  model: string
}

export const samples: Record<Language, string> = {
  JavaScript: `// Even the simplest code can hide a ghost.\nfunction findDuplicates(numbers) {\n  const duplicates = [];\n\n  for (let i = 0; i < numbers.length; i++) {\n    for (let j = i + 1; j < numbers.length; j++) {\n      if (numbers[i] === numbers[j]) {\n        duplicates.push(numbers[i]);\n      }\n    }\n  }\n\n  return duplicates;\n}\n\nfindDuplicates([1, 2, 3, 2, 4, 3, 3]);`,
  TypeScript: `function firstItem<T>(items: T[]): T {\n  return items[0];\n}\n\nconst first = firstItem<number>([]);\nconsole.log(first.toFixed(2));`,
  Python: `def add_item(item, items=[]):\n    items.append(item)\n    return items\n\nprint(add_item("ghost"))\nprint(add_item("spirit"))`,
  Go: `package main\n\nimport "fmt"\n\nfunc main() {\n    numbers := []int{1, 2, 3}\n    for i := 0; i <= len(numbers); i++ {\n        fmt.Println(numbers[i])\n    }\n}`,
  Rust: `fn main() {\n    let numbers = vec![1, 2, 3];\n    let index = 3;\n    println!("{}", numbers[index]);\n}`,
}

export const demoExplanation: Explanation = {
  summary:
    "This function finds duplicate values in an array. It compares each number with every number after it, collects any matches, and returns them in a new array.",
  bugs: [
    "The same value can appear more than once in the result. A number appearing three times produces three matches.",
    "Nested loops give this O(n²) time complexity, which can get slow with larger arrays.",
  ],
  fix: "Use a Set to track numbers you’ve already seen, and another to keep duplicates unique. One pass. No lingering spirits.",
  fixedCode: `function findDuplicates(numbers) {\n  const seen = new Set();\n  const duplicates = new Set();\n\n  for (const number of numbers) {\n    if (seen.has(number)) {\n      duplicates.add(number);\n    }\n    seen.add(number);\n  }\n\n  return [...duplicates];\n}`,
  demo: true,
}

export const demoExplanations: Record<Language, Explanation> = {
  JavaScript: demoExplanation,
  TypeScript: {
    summary:
      "firstItem returns the first array element. The caller passes an empty array and then calls toFixed on its result.",
    bugs: [
      "An empty array produces undefined, so first.toFixed(2) throws at runtime. The return type T hides that possibility when unchecked indexed access is allowed.",
    ],
    fix: "Return T | undefined and check the value before using it.",
    fixedCode: `function firstItem<T>(items: T[]): T | undefined {
  return items[0];
}

const first = firstItem<number>([]);
if (first !== undefined) {
  console.log(first.toFixed(2));
}`,
    demo: true,
  },
  Python: {
    summary:
      "add_item appends an item to a list and returns the list. Both example calls omit the list argument.",
    bugs: [
      "The mutable default list is created once and reused between calls. The second call unexpectedly includes ghost from the first call.",
    ],
    fix: "Use None as the default and create a new list for each call that omits items.",
    fixedCode: `def add_item(item, items=None):
    if items is None:
        items = []
    items.append(item)
    return items

print(add_item("ghost"))
print(add_item("spirit"))`,
    demo: true,
  },
  Go: {
    summary:
      "This program loops over a slice of three integers and prints the element at each index.",
    bugs: [
      "The <= condition permits i == len(numbers), which indexes beyond the slice and panics.",
    ],
    fix: "Use range so the loop visits only existing elements.",
    fixedCode: `package main

import "fmt"

func main() {
    numbers := []int{1, 2, 3}
    for _, number := range numbers {
        fmt.Println(number)
    }
}`,
    demo: true,
  },
  Rust: {
    summary:
      "This program tries to print the element at index 3 of a vector with three elements.",
    bugs: ["Valid indices are 0 through 2. Indexing at 3 panics at runtime."],
    fix: "Use get to handle an out-of-range index explicitly.",
    fixedCode: `fn main() {
    let numbers = vec![1, 2, 3];
    let index = 3;
    match numbers.get(index) {
        Some(number) => println!("{}", number),
        None => println!("Index out of range"),
    }
}`,
    demo: true,
  },
}

export type Health = {
  connected: boolean
  models: string[]
  defaultModel: string
  message?: string
}
export async function checkHealth(signal?: AbortSignal): Promise<Health> {
  const response = await fetch("/api/health", {
    signal: signal ?? AbortSignal.timeout(6000),
  })
  if (!response.ok)
    throw new Error("Start the app backend with npm run dev or npm start.")
  return response.json()
}

export async function explainCode(
  code: string,
  language: Language,
  config: ModelConfig,
  signal: AbortSignal,
): Promise<Explanation> {
  signal.throwIfAborted()
  if (config.mode === "demo") {
    if (code.trim() !== samples[language].trim()) {
      throw new Error(
        "Sample preview only supports the built-in examples. Load sample code, or switch to Local AI to analyze your own code.",
      )
    }
    return demoExplanations[language]
  }
  let response: Response
  try {
    response = await fetch("/api/explain", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal,
      body: JSON.stringify({ code, language, model: config.model }),
    })
  } catch (error) {
    if (signal.aborted) throw error
    throw new Error(
      "Could not reach the app backend. Start it with npm run dev or npm start.",
    )
  }
  let result
  try {
    result = await response.json()
  } catch {
    throw new Error(
      "The app backend did not return JSON. Start both services with npm run dev.",
    )
  }
  if (!response.ok)
    throw new Error(result.error || `Request failed (${response.status}).`)
  if (
    typeof result.summary !== "string" ||
    !Array.isArray(result.bugs) ||
    !result.bugs.every((bug: unknown) => typeof bug === "string") ||
    typeof result.fix !== "string" ||
    typeof result.fixedCode !== "string" ||
    result.demo !== false
  ) {
    throw new Error("The explanation was incomplete. Please try again.")
  }
  return result as Explanation
}
