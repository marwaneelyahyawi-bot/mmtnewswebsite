import Link from "next/link";
import { getIndicator } from "@/config/indicators";
import { outcomeOf } from "@/data/derive";
import type { CalendarEvent } from "@/data/types";
import { fmtDay, fmtTime, tx, type Locale } from "@/i18n";
import { L } from "@/i18n";
import { ui } from "@/i18n/ui";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/primitives";

export function ImpactMeter({ level, locale }: { level: 1 | 2 | 3; locale: Locale }) {
  const label = tx(level === 3 ? ui.impactHigh : level === 2 ? ui.impactMed : ui.impactLow, locale);
  return (
    <span className="inline-flex items-center gap-1.5" title={label}>
      <span className="flex items-end gap-0.5" aria-hidden>
        {[1, 2, 3].map((i) => <span key={i} className={cn("w-1 rounded-sm", i <= level ? (level === 3 ? "bg-down" : level === 2 ? "bg-warn" : "bg-up") : "bg-line")} style={{ height: 6 + i * 4 }} />)}
      </span>
      <span className="sr-only">{label}</span>
    </span>
  );
}

export function BiasMeter({ bias, locale }: { bias: "bullish" | "neutral" | "bearish"; locale: Locale }) {
  const pos = bias === "bullish" ? 83 : bias === "neutral" ? 50 : 17;
  return (
    <div>
      <div className="relative h-2.5 rounded-full bg-gradient-to-r from-down/70 via-warn/70 to-up/70">
        <span className="absolute top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-bg bg-gold shadow-lg transition-all rtl:translate-x-1/2" style={{ insetInlineStart: `${pos}%` }} />
      </div>
      <div className="mt-2 flex justify-between text-[11px] text-faint"><span>{tx(ui.bearish, locale)}</span><span>{tx(ui.neutral, locale)}</span><span>{tx(ui.bullish, locale)}</span></div>
    </div>
  );
}
export const biasTone = (b: string) => (b === "bullish" ? "up" : b === "bearish" ? "down" : "warn") as "up" | "down" | "warn";
export const biasLabel = (b: "bullish" | "neutral" | "bearish") => (b === "bullish" ? ui.bullish : b === "bearish" ? ui.bearish : ui.neutral);

export function Outcome({ e, locale }: { e: Pick<CalendarEvent, "actual" | "forecast">; locale: Locale }) {
  const o = outcomeOf(e);
  if (!e.actual) return <span className="text-faint">—</span>;
  return (
    <span className={cn("num font-semibold", o === "beat" && "text-gold", o === "miss" && "text-gold")} title={o === "beat" ? tx(L("Above forecast", "Au-dessus de la prévision", "أعلى من المتوقع"), locale) : o === "miss" ? tx(L("Below forecast", "En dessous de la prévision", "أقل من المتوقع"), locale) : undefined}>
      {o === "beat" && <span aria-hidden>▲ </span>}{o === "miss" && <span aria-hidden>▼ </span>}{e.actual}
    </span>
  );
}

/** Actual / Forecast / Previous table (server-rendered). */
export function EventsTable({ events, locale, showDate }: { events: CalendarEvent[]; locale: Locale; showDate?: boolean }) {
  return (
    <div className="card overflow-x-auto">
      <table className="w-full min-w-[620px] text-sm">
        <thead>
          <tr className="border-b border-line text-xs uppercase tracking-wider text-faint">
            <th className="p-3.5 text-start font-medium">{tx(L("When", "Quand", "الموعد"), locale)}</th>
            <th className="p-3.5 text-start font-medium">{tx(L("Release", "Publication", "الإصدار"), locale)}</th>
            <th className="p-3.5 text-center font-medium">{tx(ui.importance, locale)}</th>
            <th className="p-3.5 text-end font-medium">{tx(ui.actual, locale)}</th>
            <th className="p-3.5 text-end font-medium">{tx(ui.forecast, locale)}</th>
            <th className="p-3.5 text-end font-medium">{tx(ui.previous, locale)}</th>
          </tr>
        </thead>
        <tbody>
          {events.map((e) => {
            const ind = e.indicatorId ? getIndicator(e.indicatorId) : undefined;
            return (
              <tr key={e.id} className="border-b border-line/60 last:border-0 hover:bg-surface-2/40">
                <td className="num whitespace-nowrap p-3.5 text-muted">{showDate && <span className="me-2">{fmtDay(e.at, locale)}</span>}{fmtTime(e.at, locale)}</td>
                <td className="p-3.5"><Badge className="me-2">{e.country}</Badge>{ind ? <Link href={`/indicators/${ind.id}`} className="hover:text-gold">{e.title}</Link> : e.title}</td>
                <td className="p-3.5 text-center"><ImpactMeter level={e.importance} locale={locale} /></td>
                <td className="p-3.5 text-end"><Outcome e={e} locale={locale} /></td>
                <td className="num p-3.5 text-end text-muted">{e.forecast ?? "—"}</td>
                <td className="num p-3.5 text-end text-muted">{e.previous ?? "—"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
