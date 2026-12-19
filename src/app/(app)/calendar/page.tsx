import type { Metadata } from "next";
import Link from "next/link";
import { CalendarList } from "@/components/calendar/CalendarList";
import { ImpactMeter } from "@/components/data";
import { Countdown } from "@/components/motion";
import { GhostRows } from "@/components/ui/ghosts";
import { Badge, Card, PageHeader, btn } from "@/components/ui/primitives";
import { Resolve } from "@/components/ui/Resolve";
import { getCalendar } from "@/data/providers/calendar";
import { L, fmtDate, fmtTime } from "@/i18n";
import { getT } from "@/i18n/server";
import { ui } from "@/i18n/ui";
import { dayBounds, dayKey, parseDayKey } from "@/lib/utils";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Economic calendar" };

export default async function CalendarPage({ searchParams }: { searchParams: Promise<{ day?: string; view?: string }> }) {
  const sp = await searchParams;
  const { t, locale } = await getT();
  const v = await getViewer();
  const full = v.can("calendar_full");
  // Server-side enforcement: Free is clamped to today whatever the query string says.
  const base = full ? parseDayKey(sp.day) ?? new Date() : new Date();
  const week = full && sp.view === "week";
  const start = dayBounds(base).from;
  const end = week ? new Date(start.getTime() + 7 * 86400_000 - 1) : dayBounds(base).to;
  const result = await getCalendar({ from: start, to: end });
  const shift = (d: number) => dayKey(new Date(base.getTime() + d * (week ? 7 : 1) * 86400_000));
  const q = (day: string) => `?day=${day}${week ? "&view=week" : ""}`;
  const nextEvent = result.status === "ok" ? result.data.find((e) => new Date(e.at).getTime() > Date.now()) : undefined;

  return (
    <>
      <PageHeader eyebrow={t(L("Calendar", "Calendrier", "التقويم"))} title={t(L("Economic calendar", "Calendrier économique", "التقويم الاقتصادي"))}
        desc={full ? t(L("Every scheduled release, with importance, countdown and Actual vs Forecast vs Previous.", "Toutes les publications programmées, avec importance, compte à rebours et Réel vs Prévision vs Précédent.", "كل الإصدارات المجدولة مع الأهمية والعدّ التنازلي والفعلي مقابل المتوقع والسابق.")) : t(L("Today's scheduled releases, with importance, countdown and Actual vs Forecast vs Previous.", "Les publications du jour, avec importance, compte à rebours et Réel vs Prévision vs Précédent.", "إصدارات اليوم مع الأهمية والعدّ التنازلي والفعلي مقابل المتوقع والسابق."))}
        actions={full ? (
          <>
            <Link className={btn("outline", "sm")} href={q(shift(-1))}>←<span className="sr-only">Previous</span></Link>
            <Link className={btn("outline", "sm")} href="/calendar">{t(ui.today)}</Link>
            <Link className={btn("outline", "sm")} href={q(shift(1))}>→<span className="sr-only">Next</span></Link>
            <Link className={btn(week ? "primary" : "ghost", "sm")} href={`?day=${dayKey(base)}&view=week`}>{t(L("Week", "Semaine", "أسبوع"))}</Link>
            <Link className={btn(!week ? "primary" : "ghost", "sm")} href={`?day=${dayKey(base)}`}>{t(L("Day", "Jour", "يوم"))}</Link>
          </>
        ) : <Badge tone="gold">{fmtDate(new Date(), locale, { weekday: "long", day: "numeric", month: "long" })}</Badge>} />

      {nextEvent && (
        <Card className="bg-grain mb-8 flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2"><Badge tone="gold">{t(L("Next release", "Prochaine publication", "الإصدار القادم"))}</Badge><ImpactMeter level={nextEvent.importance} locale={locale} /></div>
            <h2 className="font-display text-2xl font-semibold"><Badge className="me-2 align-middle">{nextEvent.country}</Badge>{nextEvent.title}</h2>
            <p className="mt-1 text-sm text-muted">{fmtTime(nextEvent.at, locale)} · {t(ui.forecast)} <span className="num">{nextEvent.forecast ?? "—"}</span> · {t(ui.previous)} <span className="num">{nextEvent.previous ?? "—"}</span></p>
          </div>
          <Countdown to={nextEvent.at} doneLabel={t(L("Released", "Publié", "صدر"))} size="lg" />
        </Card>
      )}

      <Resolve result={result} title={L("No releases scheduled", "Aucune publication programmée", "لا توجد إصدارات مجدولة")} desc={L("When economic releases are scheduled for this period they will appear here, with their forecast and previous values.", "Lorsque des publications économiques sont programmées pour cette période, elles apparaîtront ici avec leur prévision et valeur précédente.", "عند جدولة إصدارات اقتصادية لهذه الفترة ستظهر هنا مع توقعاتها وقيمها السابقة.")} ghost={<GhostRows rows={4} />}>
        {(events) => <CalendarList events={events} />}
      </Resolve>

      <p className="mt-4 text-xs text-faint">{t(ui.timesNote)}</p>
      {!full && (
        <Card className="mt-8 flex flex-col items-start justify-between gap-3 border-gold/30 p-5 sm:flex-row sm:items-center">
          <p className="text-sm text-muted">{t(L("Free shows today only. Pro unlocks any day or week, plus the Week-Ahead Planner.", "Gratuit affiche aujourd'hui uniquement. Pro débloque n'importe quel jour ou semaine, plus le Planificateur de semaine.", "المجاني يعرض اليوم فقط. برو يفتح أي يوم أو أسبوع إضافةً إلى مخطط الأسبوع."))}</p>
          <Link href="/pricing" className={btn("primary", "sm")}>{t(ui.seePlans)}</Link>
        </Card>
      )}
    </>
  );
}
