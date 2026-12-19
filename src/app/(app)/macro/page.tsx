import type { Metadata } from "next";
import Link from "next/link";
import { LockedPage } from "@/components/gate";
import { GhostGrid } from "@/components/ui/ghosts";
import { Badge, Card, PageHeader, SectionTitle } from "@/components/ui/primitives";
import { Resolve } from "@/components/ui/Resolve";
import { COUNTRIES, MARKETS } from "@/config/markets";
import { getIndicator } from "@/config/indicators";
import { getRisk, getSnapshot } from "@/data/providers/analysis";
import { L, tx } from "@/i18n";
import { getT } from "@/i18n/server";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Macro dashboard" };
const LEVEL = { low: "up", moderate: "warn", elevated: "warn", high: "down" } as const;
const LEVEL_L = { low: L("Low", "Faible", "منخفض"), moderate: L("Moderate", "Modéré", "معتدل"), elevated: L("Elevated", "Élevé", "مرتفع"), high: L("High", "Très élevé", "مرتفع جدًا") };

export default async function MacroPage() {
  const { t, locale } = await getT();
  const v = await getViewer();
  const title = t(L("Macro dashboard", "Tableau de bord macro", "لوحة الاقتصاد الكلي"));
  const desc = t(L("The global economy at a glance: key readings by region and where event risk and volatility are concentrated.", "L'économie mondiale en un coup d'œil : indicateurs clés par région et concentration du risque événementiel et de la volatilité.", "الاقتصاد العالمي في لمحة: القراءات الرئيسية لكل منطقة وأين يتركز خطر الأحداث والتقلب."));
  if (!v.can("macro")) return <LockedPage feature="macro" title={title} desc={desc} ghost={<Card className="p-6"><GhostGrid n={6} /></Card>} />;
  const [snap, risk] = await Promise.all([getSnapshot(), getRisk(locale)]);
  return (
    <>
      <PageHeader eyebrow="Premium" title={title} desc={desc} />
      <SectionTitle title={t(L("Regional readings", "Lectures régionales", "القراءات الإقليمية"))} />
      <Resolve result={snap} title={L("Regional data is being prepared", "Les données régionales sont en préparation", "البيانات الإقليمية قيد الإعداد")} ghost={<GhostGrid n={5} />}>
        {(d) => (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {d.countries.map((c) => (
              <Card key={c.code} hover className="p-5">
                <h3 className="mb-3 font-display text-xl font-semibold">{COUNTRIES[c.code] ? tx(COUNTRIES[c.code], locale) : c.code}</h3>
                <dl className="space-y-2 text-sm">{c.metrics.map((m) => <div key={m.indicatorId} className="flex items-baseline justify-between gap-3 border-b border-line/50 pb-1.5 last:border-0"><dt className="text-muted">{getIndicator(m.indicatorId)?.short ?? m.indicatorId}</dt><dd className="num font-semibold">{m.value}{m.previous && <span className="ms-2 text-xs font-normal text-faint">({m.previous})</span>}</dd></div>)}</dl>
              </Card>
            ))}
          </div>
        )}
      </Resolve>
      <SectionTitle title={t(L("Risk & volatility assessment", "Évaluation du risque et de la volatilité", "تقييم المخاطر والتقلب"))} desc={t(L("Where event risk is concentrated across markets right now.", "Où se concentre aujourd'hui le risque événementiel selon les marchés.", "أين يتركز خطر الأحداث عبر الأسواق الآن."))} />
      <Resolve result={risk} title={L("Risk assessments are being prepared", "Les évaluations de risque sont en préparation", "تقييمات المخاطر قيد الإعداد")} ghost={<GhostGrid n={4} />}>
        {(d) => (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {d.items.map((i) => { const m = MARKETS.find((x) => x.slug === i.marketSlug); return m ? (
              <Link key={i.marketSlug} href={`/markets/${m.slug}`} className="card card-hover p-4"><div className="flex items-center justify-between"><span className="font-display text-xl font-semibold">{m.symbol}</span><Badge tone={LEVEL[i.level]}>{t(LEVEL_L[i.level])}</Badge></div>{i.note && <p className="mt-2 text-sm text-muted">{i.note}</p>}</Link>) : null; })}
          </div>
        )}
      </Resolve>
    </>
  );
}
