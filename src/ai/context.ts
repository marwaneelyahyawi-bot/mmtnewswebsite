import "server-only";
import { getIndicator } from "@/config/indicators";
import { CENTRAL_BANKS, DRIVERS, getMarket } from "@/config/markets";
import { getCalendar } from "@/data/providers/calendar";
import { getCentralBanks, getMarketAnalysis } from "@/data/providers/analysis";
import { tx, type Locale } from "@/i18n";

/** Assemble live (provider-backed) context for a market. Anything missing is declared as missing, never guessed. */
export async function liveContextFor(slug: string, l: Locale): Promise<string> {
  const m = getMarket(slug);
  if (!m) return "";
  const lines: string[] = [`Market: ${m.symbol} (${tx(m.name, l)}). ${tx(m.overview, l)}`];
  lines.push("Key drivers: " + m.drivers.map(([id]) => tx(DRIVERS[id].title, l)).join("; "));
  const missing: string[] = [];

  const analysis = await getMarketAnalysis(slug, l);
  if (analysis.status === "ok") lines.push(`Editorial fundamental bias (${analysis.data.updatedAt}): ${analysis.data.bias}. ${analysis.data.reasoning}`);
  else missing.push("editorial market analysis");

  const now = Date.now();
  const cal = await getCalendar({ from: new Date(now - 7 * 86400_000), to: new Date(now + 7 * 86400_000) });
  if (cal.status === "ok") {
    const rel = cal.data.filter((e) => e.currency && m.currencies.includes(e.currency) && e.importance >= 2).slice(0, 12);
    if (rel.length) lines.push("Relevant events (UTC):\n" + rel.map((e) => `- ${e.at} ${e.country} ${e.title}: actual ${e.actual ?? "n/a"}, forecast ${e.forecast ?? "n/a"}, previous ${e.previous ?? "n/a"}`).join("\n"));
    else missing.push("relevant calendar events");
  } else missing.push("economic calendar");

  const cb = await getCentralBanks(l);
  if (cb.status === "ok") {
    const rows = cb.data.banks.filter((b) => m.centralBanks.includes(b.id)).map((b) => `- ${CENTRAL_BANKS[b.id]?.short ?? b.id}: policy rate ${b.policyRate}%, stance ${b.stance}${b.analysis ? ". " + b.analysis : ""}`);
    if (rows.length) lines.push("Central banks:\n" + rows.join("\n"));
  } else missing.push("central bank rates");

  if (missing.length) lines.push("DATA NOT AVAILABLE (say so if relevant): " + missing.join(", "));
  return lines.join("\n");
}

export function indicatorLine(id: string, l: Locale) {
  const i = getIndicator(id);
  return i ? `${tx(i.name, l)} (${i.short})` : id;
}
