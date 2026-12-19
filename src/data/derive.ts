// Pure calculations derived from provider data (no I/O, unit-tested).
import type { CalendarEvent } from "./types";

/** Parse "3.2%", "227K", "-1.5M", "$2.1B", "1,234.5" → number (K/M/B/T scaled). Returns null if not numeric. */
export function parseValue(s: string | null | undefined): number | null {
  if (!s) return null;
  const m = s.replace(/[,\s$€£¥]/g, "").match(/^(-?\d*\.?\d+)([KMBT])?%?$/i);
  if (!m) return null;
  const mult = { K: 1e3, M: 1e6, B: 1e9, T: 1e12 }[(m[2] ?? "").toUpperCase() as "K"] ?? 1;
  return parseFloat(m[1]) * mult;
}

export type Outcome = "beat" | "miss" | "inline" | "pending";
export function outcomeOf(e: Pick<CalendarEvent, "actual" | "forecast">): Outcome {
  const a = parseValue(e.actual), f = parseValue(e.forecast);
  if (a === null) return "pending";
  if (f === null) return "pending";
  if (Math.abs(a - f) < 1e-9) return "inline";
  return a > f ? "beat" : "miss";
}

/** Economic surprise index per country in [-100, 100]: mean of standardised (actual - forecast), squashed with tanh. */
export function surpriseIndex(events: CalendarEvent[], minObs = 3): Record<string, { score: number; n: number }> {
  const byTitle = new Map<string, { country: string; s: number }[]>();
  for (const e of events) {
    const a = parseValue(e.actual), f = parseValue(e.forecast);
    if (a === null || f === null) continue;
    const k = `${e.country}|${e.title}`;
    (byTitle.get(k) ?? byTitle.set(k, []).get(k)!).push({ country: e.country, s: a - f });
  }
  const perCountry = new Map<string, number[]>();
  for (const obs of byTitle.values()) {
    const sd = Math.sqrt(obs.reduce((acc, o) => acc + o.s * o.s, 0) / obs.length);
    for (const o of obs) {
      const z = sd > 0 ? o.s / sd : 0;
      (perCountry.get(o.country) ?? perCountry.set(o.country, []).get(o.country)!).push(z);
    }
  }
  const out: Record<string, { score: number; n: number }> = {};
  for (const [c, zs] of perCountry) {
    if (zs.length < minObs) continue;
    const mean = zs.reduce((a, b) => a + b, 0) / zs.length;
    out[c] = { score: Math.round(Math.tanh(mean) * 100), n: zs.length };
  }
  return out;
}

export function toCsv(rows: (string | number)[][]) {
  return rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
}
