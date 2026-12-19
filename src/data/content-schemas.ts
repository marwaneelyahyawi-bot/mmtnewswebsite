// Content slots: JSON documents that the developer pastes (Admin → Content) or imports.
// Each kind has a zod schema (validated on save AND on read, so bad content can never break a page),
// a key hint, and an example used by the admin editor and DATA_SLOTS.md.
import { z } from "zod";

const iso = z.string().min(8).max(40);
const text = (n = 6000) => z.string().min(1).max(n);

export const biasSchema = z.enum(["bullish", "neutral", "bearish"]);

export const marketAnalysisSchema = z.object({
  bias: biasSchema,
  reasoning: text(),
  summary: text(),
  cbStance: z.string().max(1500).optional(),
  updatedAt: iso,
});
export const sentimentSchema = z.object({
  items: z.array(z.object({ marketSlug: z.string(), score: z.number().min(-100).max(100), note: z.string().max(500).optional() })),
  updatedAt: iso,
});
export const centralBanksSchema = z.object({
  banks: z.array(z.object({
    id: z.string(), policyRate: z.number(), stance: z.enum(["hawkish", "neutral", "dovish"]),
    lastChange: z.object({ date: iso, bps: z.number() }).optional(), nextMeeting: iso.optional(), analysis: z.string().max(4000).optional(),
  })),
  updatedAt: iso,
});
export const rateExpectationsSchema = z.object({
  banks: z.array(z.object({
    id: z.string(),
    meetings: z.array(z.object({ date: iso, cut: z.number().min(0).max(100), hold: z.number().min(0).max(100), hike: z.number().min(0).max(100), impliedRate: z.number().optional() })),
    policyPath: z.array(z.object({ date: iso, rate: z.number() })).optional(),
  })),
  updatedAt: iso,
});
export const strengthSchema = z.object({
  currencies: z.array(z.object({
    code: z.string(), overall: z.number().min(0).max(100),
    axes: z.object({ rates: z.number().min(0).max(100), inflation: z.number().min(0).max(100), growth: z.number().min(0).max(100), labour: z.number().min(0).max(100), sentiment: z.number().min(0).max(100), surprise: z.number().min(0).max(100) }),
  })),
  updatedAt: iso,
});
export const reportSchema = z.object({
  title: text(200), summary: z.string().max(1500).optional(), publishedAt: iso,
  sections: z.array(z.object({ heading: text(200), body: text() })).min(1),
  sources: z.array(z.string().max(300)).optional(),
});
export const scenarioSchema = z.object({
  headline: text(300), context: text(3000), base: text(3000), upside: text(3000), downside: text(3000),
  markets: z.array(z.string()).optional(), publishedAt: iso,
});
export const patternsSchema = z.object({
  items: z.array(z.object({ id: z.string(), title: text(200), description: text(3000), context: z.string().max(3000).optional(), studyPeriod: z.string().max(100).optional(), sampleSize: z.number().int().optional() })),
  updatedAt: iso,
});
export const correlationSchema = z.object({
  assets: z.array(z.string()).min(2).max(20),
  matrix: z.array(z.array(z.number().min(-1).max(1))),
  window: z.string().max(60), updatedAt: iso,
});
export const snapshotSchema = z.object({
  countries: z.array(z.object({ code: z.string(), metrics: z.array(z.object({ indicatorId: z.string(), value: z.string(), previous: z.string().optional(), date: z.string().optional() })) })),
  updatedAt: iso,
});
export const riskSchema = z.object({
  items: z.array(z.object({ marketSlug: z.string(), level: z.enum(["low", "moderate", "elevated", "high"]), note: z.string().max(600).optional() })),
  updatedAt: iso,
});

export interface KindDef {
  schema: z.ZodTypeAny;
  localized: boolean; // true → one row per language (en/fr/ar), false → language-neutral ("all")
  multi: boolean; // true → many keys (reports…), false → single key
  keyHint: string;
  example: unknown;
  usedBy: string;
}
const T = "2026-01-01T09:00:00Z";
export const CONTENT_KINDS = {
  market_analysis: { schema: marketAnalysisSchema, localized: true, multi: true, keyHint: "market slug, e.g. xau-usd", usedBy: "Pro / Free (bias + AI summary on Market Detail)", example: { bias: "neutral", reasoning: "…why, framed as education…", summary: "…", cbStance: "…", updatedAt: T } },
  sentiment: { schema: sentimentSchema, localized: false, multi: false, keyHint: "all", usedBy: "Pro: Market Sentiment", example: { items: [{ marketSlug: "xau-usd", score: 20, note: "…" }], updatedAt: T } },
  central_banks: { schema: centralBanksSchema, localized: true, multi: false, keyHint: "all", usedBy: "Pro: Central Banks + Market Detail", example: { banks: [{ id: "fed", policyRate: 4.5, stance: "neutral", nextMeeting: T, analysis: "…" }], updatedAt: T } },
  rate_expectations: { schema: rateExpectationsSchema, localized: false, multi: false, keyHint: "all", usedBy: "Pro: Rate Expectations / Premium: policy forecasting", example: { banks: [{ id: "fed", meetings: [{ date: T, cut: 30, hold: 65, hike: 5, impliedRate: 4.4 }], policyPath: [{ date: T, rate: 4.25 }] }], updatedAt: T } },
  currency_strength: { schema: strengthSchema, localized: false, multi: false, keyHint: "all", usedBy: "Pro: Currency Strength Scorecard", example: { currencies: [{ code: "USD", overall: 60, axes: { rates: 70, inflation: 55, growth: 60, labour: 58, sentiment: 50, surprise: 62 } }], updatedAt: T } },
  report_daily: { schema: reportSchema, localized: true, multi: true, keyHint: "YYYY-MM-DD", usedBy: "Pro: Reports (daily)", example: { title: "Daily briefing", summary: "…", publishedAt: T, sections: [{ heading: "…", body: "…" }], sources: ["…"] } },
  report_weekly: { schema: reportSchema, localized: true, multi: true, keyHint: "YYYY-Www, e.g. 2026-W03", usedBy: "Pro: Reports (weekly)", example: { title: "Weekly outlook", publishedAt: T, sections: [{ heading: "…", body: "…" }] } },
  report_institutional: { schema: reportSchema, localized: true, multi: true, keyHint: "slug, e.g. 2026-q1-macro", usedBy: "Premium: Institutional Reports", example: { title: "Quarterly macro review", publishedAt: T, sections: [{ heading: "…", body: "…" }], sources: ["…"] } },
  news_scenario: { schema: scenarioSchema, localized: true, multi: true, keyHint: "slug, e.g. 2026-01-cpi-hot", usedBy: "Pro: News Scenarios", example: { headline: "…", context: "…", base: "…", upside: "…", downside: "…", markets: ["xau-usd"], publishedAt: T } },
  patterns: { schema: patternsSchema, localized: true, multi: false, keyHint: "all", usedBy: "Premium: Pattern Recognition", example: { items: [{ id: "p1", title: "…", description: "…", studyPeriod: "2000–2025", sampleSize: 24 }], updatedAt: T } },
  correlation: { schema: correlationSchema, localized: false, multi: false, keyHint: "all", usedBy: "Premium: Correlation Matrix", example: { assets: ["XAU/USD", "DXY"], matrix: [[1, -0.6], [-0.6, 1]], window: "90 days", updatedAt: T } },
  country_snapshot: { schema: snapshotSchema, localized: false, multi: false, keyHint: "all", usedBy: "Pro: Multi-Country / Premium: Macro Dashboard", example: { countries: [{ code: "US", metrics: [{ indicatorId: "cpi", value: "3.1%", previous: "3.2%", date: "2026-01" }] }], updatedAt: T } },
  risk: { schema: riskSchema, localized: true, multi: false, keyHint: "all", usedBy: "Premium: Macro Dashboard (risk & volatility)", example: { items: [{ marketSlug: "xau-usd", level: "elevated", note: "…" }], updatedAt: T } },
} satisfies Record<string, KindDef>;
export type ContentKind = keyof typeof CONTENT_KINDS;
export const CONTENT_KIND_IDS = Object.keys(CONTENT_KINDS) as ContentKind[];
export type ContentOf<K extends ContentKind> = z.infer<(typeof CONTENT_KINDS)[K]["schema"]>;
