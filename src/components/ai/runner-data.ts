import { INDICATORS } from "@/config/indicators";
import { MARKETS } from "@/config/markets";
import { tx, type Locale } from "@/i18n";

/** Serializable option lists for <AiRunner>. */
export function runnerData(locale: Locale) {
  return {
    markets: MARKETS.map((m) => ({ slug: m.slug, symbol: `${m.symbol} · ${tx(m.name, locale)}` })),
    indicators: INDICATORS.map((i) => ({ id: i.id, label: `${i.short} · ${tx(i.name, locale)}` })),
    marketIndicators: Object.fromEntries(MARKETS.map((m) => [m.slug, m.indicators])),
  };
}
