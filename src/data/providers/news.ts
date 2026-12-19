import "server-only";
import { cached, getJson } from "../cache";
import { settle, type NewsItem, type Result } from "../types";

// DATA-SLOT: NEWS
// Fill: set FINNHUB_KEY in .env (or implement another source and return NewsItem[]).
// Format: NewsItem[] { id, title, source, url, publishedAt (ISO), summary?, tags? } newest first.
// Suggested: Finnhub /news (free tier), FMP news, Marketaux. Plans: Free (basic), Premium (AI impact read per item).
interface FinnhubNews { id: number; headline: string; source: string; url: string; datetime: number; summary: string; category: string }

export const getNews = (limit = 30): Promise<Result<NewsItem[]>> =>
  settle(async () => {
    const key = process.env.FINNHUB_KEY;
    if (!key) return [];
    const rows = await cached("news:general", 120_000, () => getJson<FinnhubNews[]>(`https://finnhub.io/api/v1/news?category=general&token=${key}`));
    return rows.slice(0, limit).map((n) => ({
      id: String(n.id), title: n.headline, source: n.source, url: n.url, publishedAt: new Date(n.datetime * 1000).toISOString(),
      summary: n.summary ? n.summary.slice(0, 400) : undefined, tags: n.category ? [n.category] : undefined,
    }));
  });
