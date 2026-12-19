import type { Metadata } from "next";
import { ImpactMeter } from "@/components/data";
import { LockedPage } from "@/components/gate";
import { Reveal } from "@/components/motion";
import { GhostRows } from "@/components/ui/ghosts";
import { Badge, Card, PageHeader } from "@/components/ui/primitives";
import { Resolve } from "@/components/ui/Resolve";
import { getCalendar } from "@/data/providers/calendar";
import { L, fmtDate, fmtTime } from "@/i18n";
import { getT } from "@/i18n/server";
import { ui } from "@/i18n/ui";
import { dayBounds } from "@/lib/utils";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Week-ahead planner" };

export default async function WeekAheadPage() {
  const { t, locale } = await getT();
  const v = await getViewer();
  const title = t(L("Week-ahead planner", "Planificateur de la semaine", "مخطط الأسبوع القادم"));
  const desc = t(L("Your next seven days of releases, organised by day, with the heaviest days highlighted so you know where to focus.", "Vos sept prochains jours de publications, jour par jour, avec les journées les plus chargées mises en avant.", "أيامك السبعة القادمة من الإصدارات منظمة يومًا بيوم مع إبراز الأيام الأثقل لتعرف أين تركّز."));
  if (!v.can("week_ahead")) return <LockedPage feature="week_ahead" title={title} desc={desc} ghost={<Card className="p-6"><GhostRows rows={5} /></Card>} />;
  const r = await getCalendar({ from: dayBounds().from, to: dayBounds(new Date(), 6).to });
  return (
    <>
      <PageHeader eyebrow="Pro" title={title} desc={desc} />
      <Resolve result={r} title={L("A quiet week so far", "Une semaine calme pour l'instant", "أسبوع هادئ حتى الآن")} desc={L("Scheduled releases and central bank meetings for the next seven days will be planned here.", "Les publications et réunions de banques centrales des sept prochains jours seront planifiées ici.", "ستُخطَّط هنا الإصدارات واجتماعات البنوك المركزية للأيام السبعة القادمة.")} ghost={<GhostRows rows={4} />}>
        {(events) => {
          const days = Array.from({ length: 7 }, (_, i) => { const b = dayBounds(new Date(), i); return { b, items: events.filter((e) => e.at >= b.from.toISOString() && e.at <= b.to.toISOString()) }; });
          const heavy = Math.max(...days.map((d) => d.items.filter((e) => e.importance === 3).length));
          return (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {days.map(({ b, items }, i) => {
                const high = items.filter((e) => e.importance === 3).length;
                return (
                  <Reveal key={i} delay={(i % 3) * 0.06}>
                    <Card className={`h-full p-5 ${high > 0 && high === heavy ? "border-gold/50" : ""}`}>
                      <div className="mb-3 flex items-center justify-between"><h2 className="font-display text-xl font-semibold">{i === 0 ? t(ui.today) : fmtDate(b.from, locale, { weekday: "long" })}<span className="ms-2 text-sm font-normal text-faint">{fmtDate(b.from, locale, { day: "numeric", month: "short" })}</span></h2>
                        {high > 0 && <Badge tone={high === heavy ? "gold" : "warn"}>{high} {t(ui.impactHigh)}</Badge>}</div>
                      {items.length === 0 ? <p className="text-sm text-faint">{t(L("No scheduled releases.", "Aucune publication programmée.", "لا توجد إصدارات مجدولة."))}</p> : (
                        <ul className="space-y-2.5">{items.sort((a, c) => c.importance - a.importance).slice(0, 8).map((e) => <li key={e.id} className="flex items-center gap-3 text-sm"><span className="num w-12 shrink-0 text-muted">{fmtTime(e.at, locale)}</span><Badge>{e.country}</Badge><span className="min-w-0 flex-1 truncate">{e.title}</span><ImpactMeter level={e.importance} locale={locale} /></li>)}</ul>
                      )}
                    </Card>
                  </Reveal>
                );
              })}
            </div>
          );
        }}
      </Resolve>
    </>
  );
}
