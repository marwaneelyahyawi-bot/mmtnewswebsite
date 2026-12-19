// AI engine: retrieval → prompt → model routing → compliance guard. No Next.js / request dependencies,
// so it can be unit-tested and run by the evaluation harness.
import type { PlanId } from "@/config/entitlements";
import { DISCLAIMER_SHORT } from "@/config/site";
import { tx, type Locale } from "@/i18n";
import { enforce } from "./compliance";
import { retrieve } from "./kb";
import { searchLibrary } from "./library";
import { AiUnavailableError, complete, llmConfigured, tierForPlan, type Msg } from "./llm";
import { buildSystemPrompt } from "./prompts";

export type AiMode = "chat" | "impact" | "simulate" | "reaction" | "news" | "briefing";
export interface Source { title: string; ref: string; kind: "library" | "kb" }
export interface AskInput {
  mode: AiMode; plan: PlanId; locale: Locale; question: string; history?: Msg[]; liveContext?: string; priority?: boolean;
  /** Used when no LLM is configured (impact mode only): a deterministic, structural explanation. */
  structuralFallback?: string;
}
export interface AskOutput { text: string; sources: Source[]; model: string; grounded: boolean; llm: boolean }

const LANG: Record<Locale, string> = { en: "English", fr: "French", ar: "Arabic" };
const NO_DATA: Record<Locale, string> = {
  en: "I don't have information about this in my knowledge base or live data feeds, so I won't guess. You can rephrase the question around a specific indicator, central bank or market, and I'll explain how it works.",
  fr: "Je n'ai pas d'information à ce sujet dans ma base de connaissances ni dans les flux de données, donc je ne vais pas deviner. Reformulez autour d'un indicateur, d'une banque centrale ou d'un marché précis et je vous expliquerai le mécanisme.",
  ar: "لا تتوفر لديّ معلومات عن هذا في قاعدة معرفتي أو بيانات المنصة، لذلك لن أخمّن. يمكنك إعادة صياغة السؤال حول مؤشر أو بنك مركزي أو سوق محدد وسأشرح لك آلية عمله.",
};
const FROM_LIBRARY: Record<Locale, string> = { en: "From the MMT library:", fr: "Depuis la bibliothèque MMT :", ar: "من مكتبة MMT:" };

export async function gather(question: string, locale: Locale): Promise<{ sources: Source[]; block: string; items: { title: string; content: string }[] }> {
  const lib = searchLibrary(question, locale, 3);
  let kb: Awaited<ReturnType<typeof retrieve>> = [];
  try { kb = await retrieve(question, 4); } catch { /* KB unavailable: continue with the library */ }
  const items = [
    ...kb.map((h) => ({ ...h, kind: "kb" as const })),
    ...lib.map((h) => ({ ...h, kind: "library" as const })),
  ];
  const sources: Source[] = items.map((h) => ({ title: h.title, ref: h.ref, kind: h.kind }));
  const block = items.length ? items.map((h, i) => `[${i + 1}] ${h.title}\n${h.content}`).join("\n\n") : "(no relevant documents found)";
  return { sources, block, items };
}

export async function ask(input: AskInput): Promise<AskOutput> {
  const { sources, block, items } = await gather(input.question, input.locale);

  if (!llmConfigured()) {
    // Retrieval-only mode: never invent; quote what the library/KB actually contains.
    if (input.mode === "impact" && input.structuralFallback) {
      return { text: enforce(input.structuralFallback, input.locale).text, sources, model: "structural", grounded: true, llm: false };
    }
    if (input.mode !== "chat") throw new AiUnavailableError("no_key");
    if (!sources.length) return { text: enforce(NO_DATA[input.locale], input.locale).text, sources: [], model: "retrieval", grounded: false, llm: false };
    const body = items.slice(0, 2).map((h) => `**${h.title}**\n${h.content.slice(0, 700)}`).join("\n\n");
    return { text: enforce(`${FROM_LIBRARY[input.locale]}\n\n${body}`, input.locale).text, sources: sources.slice(0, 2), model: "retrieval", grounded: true, llm: false };
  }

  const system = buildSystemPrompt(input.mode, { language: LANG[input.locale], plan: input.plan, today: new Date().toISOString().slice(0, 10) });
  const user = `<context>\n${block}\n</context>\n\n<live_data>\n${input.liveContext?.trim() || "No live data was supplied for this request."}\n</live_data>\n\nUser request:\n${input.question}`;
  const messages: Msg[] = [...(input.history ?? []).slice(-6), { role: "user", content: user }];
  const { text, model } = await complete({ tier: tierForPlan(input.plan), system, messages, maxTokens: input.plan === "free" ? 500 : 1000, priority: input.plan === "premium" });
  const cited = new Set([...text.matchAll(/\[(\d+)\]/g)].map((m) => +m[1] - 1));
  const used = sources.filter((_, i) => cited.has(i));
  return { text: enforce(text, input.locale).text, sources: used.length ? used : sources, model, grounded: sources.length > 0 || !!input.liveContext, llm: true };
}

export const disclaimerFor = (l: Locale) => tx(DISCLAIMER_SHORT, l);
