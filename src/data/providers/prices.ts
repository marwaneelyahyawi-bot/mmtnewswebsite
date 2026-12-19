import "server-only";
import { MARKETS } from "@/config/markets";
import { cached, getJson } from "../cache";
import { settle, type Quote, type Result } from "../types";

// DATA-SLOT: PRICES (quotes)
// Fill: set FINNHUB_KEY (symbol per market is `finnhub` in src/config/markets.ts) or implement another QuoteProvider.
// Format: Record<marketSlug, Quote { slug, price, change, changePct, ts }>. Missing markets are simply omitted:
// every card renders a designed "price unavailable" state. Suggested: Finnhub, Twelve Data, FMP, OANDA (paid for forex).
interface FinnhubQuote { c: number; d: number | null; dp: number | null; t: number }

export const getQuotes = (slugs?: string[]): Promise<Result<Record<string, Quote>>> =>
  settle(async () => {
    const key = process.env.FINNHUB_KEY;
    if (!key) return null;
    const targets = MARKETS.filter((m) => m.finnhub && (!slugs || slugs.includes(m.slug)));
    const out: Record<string, Quote> = {};
    await Promise.all(
      targets.map(async (m) => {
        try {
          const q = await cached(`q:${m.slug}`, 30_000, () => getJson<FinnhubQuote>(`https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(m.finnhub!)}&token=${key}`), 600_000);
          if (q && q.c > 0) out[m.slug] = { slug: m.slug, price: q.c, change: q.d ?? 0, changePct: q.dp ?? 0, ts: new Date((q.t || Date.now() / 1000) * 1000).toISOString() };
        } catch { /* rate-limited or unsupported symbol: omit, UI shows empty state */ }
      })
    );
    return Object.keys(out).length ? out : null;
  });
