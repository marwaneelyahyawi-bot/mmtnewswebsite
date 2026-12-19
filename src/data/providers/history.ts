import "server-only";
import { INDICATORS } from "@/config/indicators";
import { cached, getJson } from "../cache";
import { settle, type HistorySeries, type Result } from "../types";

// DATA-SLOT: INDICATOR HISTORY
// Fill: set FRED_API_KEY in .env (free). Extend HISTORY_SERIES with more `${indicatorId}:${country}` → FRED series ids.
// Format: HistorySeries { indicatorId, country, unit, source, points: {date:"YYYY-MM-DD", value:number}[] } ascending by date.
// Suggested: FRED (free, US + OECD), Trading Economics /historical (paid), DBnomics (free). Plans: Pro, Premium.
export const HISTORY_SERIES: Record<string, { series: string; unit: string }> = {
  ...Object.fromEntries(INDICATORS.filter((i) => i.fred).map((i) => [`${i.id}:US`, i.fred!])),
  "unemployment:EU": { series: "LRHUTTTTEZM156S", unit: "%" },
  "unemployment:GB": { series: "LRHUTTTTGBM156S", unit: "%" },
  "unemployment:JP": { series: "LRHUTTTTJPM156S", unit: "%" },
};
export const historyOptions = () => Object.keys(HISTORY_SERIES).map((k) => { const [indicatorId, country] = k.split(":"); return { indicatorId, country }; });

interface FredObs { date: string; value: string }
export function getHistory(indicatorId: string, country: string, years = 10): Promise<Result<HistorySeries>> {
  return settle(async () => {
    const def = HISTORY_SERIES[`${indicatorId}:${country}`];
    const key = process.env.FRED_API_KEY;
    if (!def || !key) return null;
    const start = new Date(Date.now() - years * 365 * 86400_000).toISOString().slice(0, 10);
    const url = `https://api.stlouisfed.org/fred/series/observations?series_id=${def.series}&api_key=${key}&file_type=json&observation_start=${start}`;
    const json = await cached(`fred:${def.series}:${years}`, 6 * 3600_000, () => getJson<{ observations: FredObs[] }>(url));
    const points = json.observations.filter((o) => o.value !== ".").map((o) => ({ date: o.date, value: parseFloat(o.value) })).filter((p) => Number.isFinite(p.value));
    return points.length ? { indicatorId, country, unit: def.unit, source: "FRED", points } : null;
  });
}
