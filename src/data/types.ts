// Shared data contracts. Every provider returns `Result<T>` so every page can render
// loading (Suspense), empty, error and ok states without knowing where the data comes from.
export type Result<T> = { status: "ok"; data: T; asOf?: string } | { status: "empty" } | { status: "error"; message: string };

export const ok = <T,>(data: T, asOf?: string): Result<T> => ({ status: "ok", data, asOf });
export const empty = <T = never,>(): Result<T> => ({ status: "empty" });
export const fail = <T = never,>(message: string): Result<T> => ({ status: "error", message });

/** Run a loader and normalise to Result. Arrays/objects that are empty → `empty`. Exceptions → `error` (message only, never secrets). */
export async function settle<T>(fn: () => Promise<T | null | undefined>): Promise<Result<T>> {
  try {
    const v = await fn();
    if (v === null || v === undefined) return empty();
    if (Array.isArray(v) && v.length === 0) return empty();
    return ok(v);
  } catch (e) {
    console.error("[data]", e instanceof Error ? e.message.replace(/(key|token|apikey|c)=[^&\s]+/gi, "$1=***") : "unknown");
    return fail("provider_unavailable");
  }
}

export interface CalendarEvent {
  id: string;
  at: string; // ISO-8601 UTC
  country: string; // ISO-2 (US, EU, GB, JP, ...)
  currency?: string;
  title: string;
  indicatorId?: string; // registry id when matched
  importance: 1 | 2 | 3;
  actual: string | null; // as printed, e.g. "3.2%" or "227K"
  forecast: string | null;
  previous: string | null;
}

export interface SeriesPoint { date: string; value: number }
export interface HistorySeries { indicatorId: string; country: string; unit: string; source: string; points: SeriesPoint[] }

export interface NewsItem { id: string; title: string; source: string; url: string; publishedAt: string; summary?: string; tags?: string[] }
export interface Quote { slug: string; price: number; change: number; changePct: number; ts: string }
