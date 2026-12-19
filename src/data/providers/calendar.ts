import "server-only";
import { matchIndicator } from "@/config/indicators";
import { cached, getJson } from "../cache";
import { settle, type CalendarEvent, type Result } from "../types";

export interface CalendarProvider {
  name: string;
  isConfigured(): boolean;
  getEvents(range: { from: Date; to: Date }): Promise<CalendarEvent[]>;
}

// DATA-SLOT: ECONOMIC CALENDAR
// Fill: set TRADING_ECONOMICS_KEY in .env (or implement another CalendarProvider and return it from `provider`).
// Format: CalendarEvent[] (see src/data/types.ts). `at` is ISO-8601 UTC; actual/forecast/previous are strings as printed
// by the source ("3.2%", "227K") or null when not yet released. Suggested: Trading Economics (/calendar), FMP, Finnhub (paid).
// Plans: Free (today only, enforced in the page/API), Pro/Premium (any range).
const COUNTRY_ISO: Record<string, string> = {
  "united states": "US", "euro area": "EU", "united kingdom": "GB", japan: "JP", switzerland: "CH", australia: "AU", canada: "CA",
  "new zealand": "NZ", china: "CN", germany: "DE",
};
const ISO_CURRENCY: Record<string, string> = { US: "USD", EU: "EUR", GB: "GBP", JP: "JPY", CH: "CHF", AU: "AUD", CA: "CAD", NZ: "NZD" };
const nz = (v: unknown) => (v === null || v === undefined || String(v).trim() === "" ? null : String(v).trim());

interface TERow { CalendarId?: string; Date: string; Country: string; Event: string; Actual?: string; Previous?: string; Forecast?: string; TEForecast?: string; Importance?: number }

const tradingEconomics: CalendarProvider = {
  name: "tradingeconomics",
  isConfigured: () => !!process.env.TRADING_ECONOMICS_KEY,
  async getEvents({ from, to }) {
    const d = (x: Date) => x.toISOString().slice(0, 10);
    const url = `https://api.tradingeconomics.com/calendar/country/all/${d(from)}/${d(to)}?c=${process.env.TRADING_ECONOMICS_KEY}&f=json`;
    const rows = await cached(`cal:${d(from)}:${d(to)}`, 60_000, () => getJson<TERow[]>(url));
    return rows
      .map((r): CalendarEvent | null => {
        const country = COUNTRY_ISO[r.Country.toLowerCase()];
        if (!country) return null;
        const imp = Math.min(3, Math.max(1, r.Importance ?? 1)) as 1 | 2 | 3;
        return {
          id: r.CalendarId ?? `${r.Date}-${r.Event}`,
          at: new Date(r.Date.endsWith("Z") ? r.Date : r.Date + "Z").toISOString(),
          country, currency: ISO_CURRENCY[country], title: r.Event, indicatorId: matchIndicator(r.Event)?.id,
          importance: imp, actual: nz(r.Actual), forecast: nz(r.Forecast ?? r.TEForecast), previous: nz(r.Previous),
        };
      })
      .filter((e): e is CalendarEvent => !!e)
      .sort((a, b) => a.at.localeCompare(b.at));
  },
};

const unconfigured: CalendarProvider = { name: "none", isConfigured: () => false, async getEvents() { return []; } };
const provider = (): CalendarProvider => (tradingEconomics.isConfigured() ? tradingEconomics : unconfigured);

export const getCalendar = (range: { from: Date; to: Date }): Promise<Result<CalendarEvent[]>> => settle(() => provider().getEvents(range));
