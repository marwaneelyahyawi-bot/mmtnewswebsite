import fs from "node:fs";
import path from "node:path";

// System prompts live as versioned, editable Markdown files: src/ai/prompts/<version>/<name>.md
// Change behaviour by editing the files; bump AI_PROMPT_VERSION (new folder) to roll out / roll back.
export const PROMPT_VERSION = process.env.AI_PROMPT_VERSION || "v1";
const memo = new Map<string, string>();

function read(version: string, name: string) {
  const k = `${version}/${name}`;
  let v = memo.get(k);
  if (v === undefined) {
    v = fs.readFileSync(path.join(process.cwd(), "src", "ai", "prompts", version, `${name}.md`), "utf8");
    memo.set(k, v);
  }
  return v;
}

export function buildSystemPrompt(mode: string, vars: Record<string, string>) {
  const parts = [read(PROMPT_VERSION, "base"), read(PROMPT_VERSION, mode)];
  return parts.join("\n\n").replace(/\{\{(\w+)\}\}/g, (_, k: string) => vars[k] ?? "");
}
