import "server-only";
import type { Locale } from "@/i18n";
import { settle, type Result } from "../types";
import type { ContentOf } from "../content-schemas";
import { listContent, readContent } from "./content";

// DATA-SLOTS backed by the `contents` table (paste in Admin → Content, or import with a script).
// Each function = one slot. Formats + examples: DATA_SLOTS.md and src/data/content-schemas.ts.
//   market_analysis (per market, per language)  → bias + reasoning + AI-style summary       Free/Pro
//   sentiment / central_banks / rate_expectations / currency_strength                       Pro
//   report_daily / report_weekly / news_scenario                                           Pro
//   report_institutional / patterns / correlation / country_snapshot / risk                Premium
// Missing content → `empty` → designed empty state. Nothing here is ever invented.

export const getMarketAnalysis = (slug: string, l: Locale): Promise<Result<ContentOf<"market_analysis">>> => settle(() => readContent("market_analysis", slug, l));
export const getSentiment = (): Promise<Result<ContentOf<"sentiment">>> => settle(() => readContent("sentiment", "all", "en"));
export const getCentralBanks = (l: Locale): Promise<Result<ContentOf<"central_banks">>> => settle(() => readContent("central_banks", "all", l));
export const getRateExpectations = (): Promise<Result<ContentOf<"rate_expectations">>> => settle(() => readContent("rate_expectations", "all", "en"));
export const getStrength = (): Promise<Result<ContentOf<"currency_strength">>> => settle(() => readContent("currency_strength", "all", "en"));
export const getReports = (kind: "report_daily" | "report_weekly" | "report_institutional", l: Locale, limit = 20) => settle(() => listContent(kind, l, { limit }));
export const getScenarios = (l: Locale, limit = 20) => settle(() => listContent("news_scenario", l, { limit }));
export const getPatterns = (l: Locale): Promise<Result<ContentOf<"patterns">>> => settle(() => readContent("patterns", "all", l));
export const getCorrelation = (): Promise<Result<ContentOf<"correlation">>> => settle(() => readContent("correlation", "all", "en"));
export const getSnapshot = (): Promise<Result<ContentOf<"country_snapshot">>> => settle(() => readContent("country_snapshot", "all", "en"));
export const getRisk = (l: Locale): Promise<Result<ContentOf<"risk">>> => settle(() => readContent("risk", "all", l));
