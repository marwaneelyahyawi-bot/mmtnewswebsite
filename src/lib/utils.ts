export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const TZ = "Africa/Casablanca";
function tzOffsetMs(d: Date, tz = TZ) {
  const f = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const p = Object.fromEntries(f.formatToParts(d).map((x) => [x.type, x.value]));
  return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - (d.getTime() - d.getMilliseconds());
}
/** Start/end (UTC instants) of the calendar day containing `d` in Morocco time. */
export function dayBounds(d = new Date(), offsetDays = 0) {
  const off = tzOffsetMs(d);
  const local = new Date(d.getTime() + off);
  const startLocal = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() + offsetDays);
  const from = new Date(startLocal - off);
  return { from, to: new Date(from.getTime() + 86400_000 - 1) };
}
export const dayKey = (d: Date) => new Date(d.getTime() + tzOffsetMs(d)).toISOString().slice(0, 10);
export const parseDayKey = (s: string | undefined | null) => (s && /^\d{4}-\d{2}-\d{2}$/.test(s) ? new Date(s + "T12:00:00Z") : null);
