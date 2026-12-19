import type { Metadata } from "next";
import { LockedPage } from "@/components/gate";
import { GhostGrid } from "@/components/ui/ghosts";
import { Card, PageHeader, btn } from "@/components/ui/primitives";
import { Resolve } from "@/components/ui/Resolve";
import { INDICATORS } from "@/config/indicators";
import { COUNTRIES } from "@/config/markets";
import { getSnapshot } from "@/data/providers/analysis";
import { L, tx } from "@/i18n";
import { getT } from "@/i18n/server";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Multi-country analysis" };

export default async function MultiCountryPage({ searchParams }: { searchParams: Promise<{ c?: string | string[] }> }) {
  const { t, locale } = await getT();
  const v = await getViewer();
  const title = t(L("Multi-country analysis", "Analyse multi-pays", "تحليل متعدد الدول"));
  const desc = t(L("Compare economies side by side on the same indicators: where is inflation cooling, where is growth holding up?", "Comparez les économies côte à côte sur les mêmes indicateurs : où l'inflation recule-t-elle, où la croissance résiste-t-elle ?", "قارن الاقتصادات جنبًا إلى جنب على المؤشرات نفسها: أين يتراجع التضخم وأين يصمد النمو؟"));
  if (!v.can("multi_country")) return <LockedPage feature="multi_country" title={title} desc={desc} ghost={<Card className="p-6"><GhostGrid n={5} /></Card>} />;
  const sp = await searchParams;
  const r = await getSnapshot();
  return (
    <>
      <PageHeader eyebrow="Pro" title={title} desc={desc} />
      <Resolve result={r} title={L("Country data is being prepared", "Les données par pays sont en préparation", "بيانات الدول قيد الإعداد")} ghost={<GhostGrid n={5} />}>
        {(d) => {
          const picked = (Array.isArray(sp.c) ? sp.c : sp.c ? [sp.c] : d.countries.map((c) => c.code)).filter((c) => d.countries.some((x) => x.code === c));
          const cols = d.countries.filter((c) => picked.includes(c.code));
          const rows = INDICATORS.filter((i) => d.countries.some((c) => c.metrics.some((m) => m.indicatorId === i.id)));
          return (
            <>
              <form method="GET" className="mb-5 flex flex-wrap items-center gap-2">
                {d.countries.map((c) => <label key={c.code} className="cursor-pointer"><input type="checkbox" name="c" value={c.code} defaultChecked={picked.includes(c.code)} className="peer sr-only" /><span className="inline-block rounded-full border border-line px-3.5 py-1.5 text-sm text-muted transition peer-checked:border-gold peer-checked:bg-gold-soft peer-checked:text-gold peer-focus-visible:outline">{COUNTRIES[c.code] ? tx(COUNTRIES[c.code], locale) : c.code}</span></label>)}
                <button className={btn("primary", "sm")}>{t(L("Compare", "Comparer", "قارن"))}</button>
              </form>
              <Card className="overflow-x-auto">
                <table className="w-full min-w-[520px] text-sm">
                  <thead><tr className="border-b border-line text-xs uppercase tracking-wider text-faint"><th className="p-3.5 text-start font-medium">{t(L("Indicator", "Indicateur", "المؤشر"))}</th>{cols.map((c) => <th key={c.code} className="p-3.5 text-end font-medium">{c.code}</th>)}</tr></thead>
                  <tbody>{rows.map((i) => (
                    <tr key={i.id} className="border-b border-line/60 last:border-0 hover:bg-surface-2/40"><td className="p-3.5 font-medium">{i.short}<span className="ms-2 text-xs font-normal text-faint">{tx(i.name, locale)}</span></td>
                      {cols.map((c) => { const m = c.metrics.find((x) => x.indicatorId === i.id); return <td key={c.code} className="num p-3.5 text-end">{m ? <>{m.value}{m.previous && <span className="ms-2 text-xs text-faint">({m.previous})</span>}</> : "—"}</td>; })}</tr>))}</tbody>
                </table>
              </Card>
              <p className="mt-3 text-xs text-faint">{t(L("Values in brackets are the previous reading.", "Les valeurs entre parenthèses sont la lecture précédente.", "القيم بين الأقواس هي القراءة السابقة."))}</p>
            </>
          );
        }}
      </Resolve>
    </>
  );
}
