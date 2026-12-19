import "server-only";
import type { Market } from "@/config/markets";
import { getCalendar } from "./providers/calendar";
import { settle, type CalendarEvent, type Result } from "./types";

/** Calendar events relevant to a market: its currencies' releases that are in its indicator list or high impact. */
export async function marketEvents(m: Market, range: { from: Date; to: Date }): Promise<Result<CalendarEvent[]>> {
  const r = await getCalendar(range);
  if (r.status !== "ok") return r;
  return settle(async () => r.data.filter((e) => e.currency && m.currencies.includes(e.currency) && ((e.indicatorId && m.indicators.includes(e.indicatorId)) || e.importance === 3)));
}
