import type { Metadata } from "next";
import { LineChart } from "@/components/data/LineChart";
import { LockedPage } from "@/components/gate";
import { GhostLine } from "@/components/ui/ghosts";
import { ButtonLink, Card, PageHeader, Stat, btn } from "@/components/ui/primitives";
import { Resolve } from "@/components/ui/Resolve";
import { COUNTRIES } from "@/config/markets";
import { getIndicator } from "@/config/indicators";
import { getHistory, historyOptions } from "@/data/providers/history";
import { L, fmtNum, tx } from "@/i18n";
import { getT } from "@/i18n/server";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Historical data" };
const sel = "h-11 rounded-xl border border-line bg-surface-2/60 px-3 text-sm outline-none focus:border-gold";

export default async function HistoricalPage({ searchParams }: { searchParams: Promise<{ indicator?: string; country?: string; years?: string }> }) {
  const { t, locale } = await getT();
  const v = await getViewer();
  const title = t(L("Historical data", "Données historiques", "البيانات التاريخية"));
  const desc = t(L("See how an indicator evolved over the years, compare the latest reading with its past and export it.", "Voyez l'évolution d'un indicateur au fil des ans, comparez la dernière valeur au passé et exportez-la.", "شاهد تطور مؤشر عبر السنوات وقارن آخر قراءة بالماضي وصدّرها."));
  if (!v.can("historical")) return <LockedPage feature="historical" title={title} desc={desc} ghost={<div className="card p-8"><GhostLine /></div>} />;
  const sp = await searchParams;
  const opts = historyOptions();
  const sel_ = opts.find((o) => o.indicatorId === sp.indicator && (!sp.country || o.country === sp.country)) ?? opts.find((o) => o.indicatorId === "cpi") ?? opts[0];
  const years = [5, 10, 20].includes(Number(sp.years)) ? Number(sp.years) : 10;
  const result = await getHistory(sel_.indicatorId, sel_.country, years);
  const countries = [...new Set(opts.map((o) => o.country))];
  const indicators = [...new Set(opts.map((o) => o.indicatorId))];
  return (
    <>
      <PageHeader eyebrow="Pro" title={title} desc={desc} />
      <form method="GET" className="card mb-6 flex flex-wrap items-end gap-3 p-4">
        <label className="text-xs text-muted">{t(L("Indicator", "Indicateur", "المؤشر"))}<select name="indicator" defaultValue={sel_.indicatorId} className={`${sel} mt-1 block`}>{indicators.map((i) => <option key={i} value={i}>{getIndicator(i)?.short} · {tx(getIndicator(i)!.name, locale)}</option>)}</select></label>
        <label className="text-xs text-muted">{t(L("Country", "Pays", "الدولة"))}<select name="country" defaultValue={sel_.country} className={`${sel} mt-1 block`}>{countries.map((c) => <option key={c} value={c}>{COUNTRIES[c] ? tx(COUNTRIES[c], locale) : c}</option>)}</select></label>
        <label className="text-xs text-muted">{t(L("Period", "Période", "الفترة"))}<select name="years" defaultValue={years} className={`${sel} mt-1 block`}>{[5, 10, 20].map((y) => <option key={y} value={y}>{y} {t(L("years", "ans", "سنة"))}</option>)}</select></label>
        <button className={btn("primary")}>{t(L("Update", "Actualiser", "تحديث"))}</button>
      </form>
      <Resolve result={result} title={L("No history available for this selection", "Aucun historique pour cette sélection", "لا يوجد تاريخ لهذا الاختيار")} desc={L("Try another indicator or country. Historical series appear here as soon as they are available.", "Essayez un autre indicateur ou pays. Les séries historiques apparaissent ici dès qu'elles sont disponibles.", "جرّب مؤشرًا أو دولة أخرى. تظهر السلاسل التاريخية هنا فور توفرها.")} ghost={<GhostLine />}>
        {(s) => {
          const vals = s.points.map((p) => p.value);
          const last = s.points[s.points.length - 1], prev = s.points[s.points.length - 2];
          const f = (n: number) => fmtNum(n, locale, { maximumFractionDigits: 2 });
          return (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-4">
                <Stat label={t(L("Latest", "Dernière", "الأحدث"))} value={f(last.value)} hint={last.date} />
                <Stat label={t(L("Previous", "Précédente", "السابقة"))} value={prev ? f(prev.value) : "—"} hint={prev?.date} />
                <Stat label={t(L("Period high", "Plus haut", "الأعلى"))} value={f(Math.max(...vals))} />
                <Stat label={t(L("Period low", "Plus bas", "الأدنى"))} value={f(Math.min(...vals))} />
              </div>
              <Card className="p-5"><LineChart points={s.points} unit={s.unit} /></Card>
              <div className="flex items-center justify-between text-xs text-faint"><span>{t(L("Source", "Source", "المصدر"))}: {s.source}</span>
                <ButtonLink href={`/api/historical?indicator=${s.indicatorId}&country=${s.country}&years=${years}`} variant="outline" size="sm">CSV</ButtonLink></div>
            </div>
          );
        }}
      </Resolve>
    </>
  );
}
