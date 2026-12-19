// Server-side only LLM gateway. API keys are read from process.env and never leave the server.
// Model routing: fast/cheap model for Free; stronger model for Pro/Premium. Premium gets queue priority.
import type { PlanId } from "@/config/entitlements";

export type Tier = "fast" | "strong";
export const tierForPlan = (plan: PlanId): Tier => (plan === "free" ? "fast" : "strong");

const PROVIDER = () => (process.env.AI_PROVIDER === "openai" ? "openai" : "anthropic");
const MODELS = {
  anthropic: { fast: "claude-haiku-4-5", strong: "claude-sonnet-4-5" },
  openai: { fast: "gpt-4o-mini", strong: "gpt-4o" },
} as const;
export const modelFor = (tier: Tier) => (tier === "fast" ? process.env.AI_MODEL_FAST : process.env.AI_MODEL_STRONG) || MODELS[PROVIDER()][tier];
export const llmConfigured = () => (PROVIDER() === "openai" ? !!process.env.OPENAI_API_KEY : !!process.env.ANTHROPIC_API_KEY);

export class AiUnavailableError extends Error {}

// Concurrency gate: Premium ("priority AI processing") jumps the queue.
const MAX_CONCURRENT = 6;
let running = 0;
const queue: { prio: boolean; go: () => void }[] = [];
async function slot<T>(prio: boolean, fn: () => Promise<T>): Promise<T> {
  if (running >= MAX_CONCURRENT) await new Promise<void>((go) => (prio ? queue.unshift({ prio, go }) : queue.push({ prio, go })));
  running++;
  try { return await fn(); } finally { running--; queue.shift()?.go(); }
}

export interface Msg { role: "user" | "assistant"; content: string }

export async function complete(opts: { tier: Tier; system: string; messages: Msg[]; maxTokens?: number; priority?: boolean }): Promise<{ text: string; model: string }> {
  if (!llmConfigured()) throw new AiUnavailableError("no_key");
  const model = modelFor(opts.tier);
  const maxTokens = opts.maxTokens ?? 900;
  return slot(!!opts.priority, async () => {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 45_000);
    try {
      if (PROVIDER() === "anthropic") {
        const res = await fetch("https://api.anthropic.com/v1/messages", {
          method: "POST", signal: ctrl.signal,
          headers: { "content-type": "application/json", "x-api-key": process.env.ANTHROPIC_API_KEY!, "anthropic-version": "2023-06-01" },
          body: JSON.stringify({ model, max_tokens: maxTokens, system: opts.system, messages: opts.messages }),
        });
        if (!res.ok) throw new AiUnavailableError(`anthropic_${res.status}`);
        const j = (await res.json()) as { content?: { type: string; text?: string }[] };
        return { text: (j.content ?? []).map((c) => c.text ?? "").join("").trim(), model };
      }
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST", signal: ctrl.signal,
        headers: { "content-type": "application/json", authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
        body: JSON.stringify({ model, max_tokens: maxTokens, messages: [{ role: "system", content: opts.system }, ...opts.messages] }),
      });
      if (!res.ok) throw new AiUnavailableError(`openai_${res.status}`);
      const j = (await res.json()) as { choices?: { message?: { content?: string } }[] };
      return { text: (j.choices?.[0]?.message?.content ?? "").trim(), model };
    } catch (e) {
      if (e instanceof AiUnavailableError) throw e;
      throw new AiUnavailableError("network");
    } finally {
      clearTimeout(t);
    }
  });
}
