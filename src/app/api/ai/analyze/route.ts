import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { userPrefs } from "@/db/schema";
import { ask, type AiMode } from "@/ai/engine";
import { liveContextFor, indicatorLine } from "@/ai/context";
import { structuralImpact } from "@/ai/structural";
import { AiUnavailableError } from "@/ai/llm";
import type { FeatureId } from "@/config/entitlements";
import { getMarket, MARKETS } from "@/config/markets";
import { apiError, guard, isResponse, parseJson } from "@/lib/guard";
import { consume, refund } from "@/lib/usage";
import { getLocale } from "@/i18n/server";

export const dynamic = "force-dynamic";
const schema = z.object({
  mode: z.enum(["impact", "simulate", "reaction", "news", "briefing"]),
  marketSlug: z.string().max(40).optional(),
  indicatorId: z.string().max(40).optional(),
  direction: z.enum(["above", "below", "inline"]).optional(),
  text: z.string().trim().max(1200).optional(),
});
const FEATURE: Record<string, FeatureId> = { impact: "impact_basic", simulate: "simulator", reaction: "reaction", news: "news_realtime", briefing: "briefing" };

export async function POST(req: Request) {
  const parsed = await parseJson(req, schema);
  if (isResponse(parsed)) return parsed;
  const d = parsed.data;
  const g = await guard(req, { feature: FEATURE[d.mode], rl: ["ai-analyze", 15, 60] });
  if (isResponse(g)) return g;
  const { user, plan, limits } = g.viewer;
  const locale = await getLocale();
  const market = d.marketSlug ? getMarket(d.marketSlug) : undefined;
  if (d.marketSlug && !market) return apiError("unknown_market", 400);
  if (d.mode !== "briefing" && d.mode !== "news" && !market) return apiError("market_required", 400);
  if (d.mode === "news" && !d.text) return apiError("text_required", 400);
  if (d.mode === "simulate" && !d.text) return apiError("text_required", 400);

  // Daily quota for the Free plan's single impact analysis (Pro+ unlimited).
  const quotaKey = d.mode === "impact" ? "impact" : null;
  if (quotaKey) {
    const q = await consume(user.id, quotaKey, limits.impactPerDay);
    if (!q.ok) return apiError("limit_reached", 429, { limit: limits.impactPerDay, plan });
  }

  try {
    let question = "";
    let live = "";
    let structural: string | undefined;
    if (d.mode === "impact" && market) {
      const ind = d.indicatorId ?? market.indicators[0];
      question = `Explain the impact of ${indicatorLine(ind, "en")} on ${market.symbol}.`;
      live = await liveContextFor(market.slug, locale);
      structural = structuralImpact(market.slug, ind, locale) ?? undefined;
    } else if (d.mode === "simulate" && market) {
      question = `Scenario to simulate for ${market.symbol}: ${d.text}`;
      live = await liveContextFor(market.slug, locale);
    } else if (d.mode === "reaction" && market) {
      const ind = d.indicatorId ?? market.indicators[0];
      question = `How have markets typically reacted when ${indicatorLine(ind, "en")} prints ${d.direction ?? "above"} forecast? Focus on ${market.symbol}.`;
      live = await liveContextFor(market.slug, locale);
    } else if (d.mode === "news") {
      question = `Headline: ${d.text}`;
    } else if (d.mode === "briefing") {
      const [prefs] = await db.select().from(userPrefs).where(eq(userPrefs.userId, user.id)).limit(1);
      const slugs = (prefs?.watched?.length ? prefs.watched : []).filter((s) => MARKETS.some((m) => m.slug === s)).slice(0, 6);
      if (!slugs.length) return apiError("no_watched_markets", 400);
      question = `Prepare my briefing for: ${slugs.join(", ")}.`;
      live = (await Promise.all(slugs.map((s) => liveContextFor(s, locale)))).join("\n\n---\n\n");
    }
    const out = await ask({ mode: d.mode as AiMode, plan, locale, question, liveContext: live, structuralFallback: structural, priority: plan === "premium" });
    return NextResponse.json({ text: out.text, sources: out.sources.map((s) => ({ title: s.title, ref: s.ref })), llm: out.llm });
  } catch (e) {
    if (quotaKey) await refund(user.id, quotaKey);
    if (e instanceof AiUnavailableError) return apiError("ai_unavailable", 503);
    console.error("[ai/analyze]", e instanceof Error ? e.message : "error");
    return apiError("server_error", 500);
  }
}
