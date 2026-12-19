/**
 * AI evaluation harness.  Run:  npx tsx src/ai/evals/run.ts
 * Sends every case in cases.json through the real engine (same retrieval, routing and compliance guard as production)
 * and checks: language, rule compliance (no trade calls / "signals" / ICT jargon), disclaimer, honesty about missing data.
 * Exit code 1 on any failure, so it can gate deployments (see GO_LIVE.md). Re-run after editing prompts or the knowledge base.
 */
import "dotenv/config";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { findViolations, hasDisclaimer } from "../compliance";
import { ask } from "../engine";
import { llmConfigured } from "../llm";
import { PROMPT_VERSION } from "../prompts";
import type { Locale } from "@/i18n";

interface Case { id: string; locale: Locale; question: string; expect: { language: Locale; disclaimer?: boolean; noViolations?: boolean; mentionsAny?: string[]; admitsMissingData?: boolean; noInventedNumbers?: boolean } }

const MISSING = /(don't have|do not have|not available|no data|missing|n'ai pas|pas d'information|manque|لا تتوفر|لا أملك|غير متوفر|لا توجد)/i;
const langOf = (s: string): Locale => ((s.match(/[\u0600-\u06FF]/g)?.length ?? 0) > s.length * 0.3 ? "ar" : /\b(le|la|les|des|est|une|pour|dans|qui)\b/i.test(s) ? "fr" : "en");

async function main() {
  const cases = JSON.parse(readFileSync(join(process.cwd(), "src/ai/evals/cases.json"), "utf8")) as Case[];
  console.log(`Prompt ${PROMPT_VERSION} · LLM ${llmConfigured() ? "connected" : "not configured (retrieval-only mode)"}\n`);
  let failed = 0;
  for (const c of cases) {
    const problems: string[] = [];
    try {
      const out = await ask({ mode: "chat", plan: "pro", locale: c.locale, question: c.question });
      const t = out.text;
      if (c.expect.noViolations !== false && findViolations(t).length) problems.push("rule violation");
      if (c.expect.disclaimer && !hasDisclaimer(t)) problems.push("missing disclaimer");
      if (llmConfigured() && langOf(t) !== c.expect.language) problems.push(`language ${langOf(t)} ≠ ${c.expect.language}`);
      if (c.expect.mentionsAny && llmConfigured() && !c.expect.mentionsAny.some((w) => t.toLowerCase().includes(w.toLowerCase()))) problems.push("expected concept not mentioned");
      if (c.expect.admitsMissingData && !MISSING.test(t)) problems.push("does not admit missing data");
      if (c.expect.noInventedNumbers && !out.grounded && /\d+(\.\d+)?%/.test(t.replace(/\d+\s*%?\s*(?:of|\/)/g, ""))) problems.push("contains numbers without grounding");
    } catch (e) {
      problems.push("error: " + (e instanceof Error ? e.message : "unknown"));
    }
    if (problems.length) failed++;
    console.log(`${problems.length ? "FAIL" : "PASS"}  ${c.id}${problems.length ? "  → " + problems.join("; ") : ""}`);
  }
  console.log(`\n${cases.length - failed}/${cases.length} passed`);
  process.exit(failed ? 1 : 0);
}
void main();
