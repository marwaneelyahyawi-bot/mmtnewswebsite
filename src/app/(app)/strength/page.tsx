import type { Metadata } from "next";
import { LockedPage } from "@/components/gate";
import { Counter, Radar, Reveal } from "@/components/motion";
import { GhostRadar } from "@/components/ui/ghosts";
import { Badge, Card, PageHeader } from "@/components/ui/primitives";
import { Resolve } from "@/components/ui/Resolve";
import { getStrength } from "@/data/providers/analysis";
import { L } from "@/i18n";
import { getT } from "@/i18n/server";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Currency strength scorecard" };

export default async function StrengthPage() {
  const { t } = await getT();
  const v = await getViewer();
  const title = t(L("Currency Strength Scorecard", "Tableau de force des devises", "لوحة قوة العملات"));
  const desc = t(L("A fundamentals radar for each major currency across six dimensions. Scores describe the economic backdrop, not a price forecast.", "Un radar fondamental pour chaque devise majeure sur six dimensions. Les scores décrivent le contexte économique, pas une prévision de prix.", "رادار أساسي لكل عملة رئيسية عبر ست أبعاد. تصف الدرجات الخلفية الاقتصادية وليست توقعًا للسعر."));
  if (!v.can("strength")) return <LockedPage feature="strength" title={title} desc={desc} ghost={<div className="grid gap-4 sm:grid-cols-3">{[0, 1, 2].map((i) => <Card key={i} className="p-6"><GhostRadar /></Card>)}</div>} />;
  const r = await getStrength();
  const axesLabels = [L("Rates", "Taux", "الفائدة"), L("Inflation", "Inflation", "التضخم"), L("Growth", "Croissance", "النمو"), L("Labour", "Emploi", "العمل"), L("Sentiment", "Sentiment", "المعنويات"), L("Surprises", "Surprises", "المفاجآت")];
  return (
    <>
      <PageHeader eyebrow="Pro" title={title} desc={desc} />
      <Resolve result={r} title={L("Scorecards are being prepared", "Les tableaux sont en préparation", "اللوحات قيد الإعداد")} desc={L("Each currency's radar appears here once its fundamentals have been scored.", "Le radar de chaque devise apparaît ici dès que ses fondamentaux ont été notés.", "يظهر رادار كل عملة هنا فور تقييم أساسياتها.")} ghost={<GhostRadar />}>
        {(d) => {
          const sorted = [...d.currencies].sort((a, b) => b.overall - a.overall);
          return (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {sorted.map((c, i) => (
                <Reveal key={c.code} delay={(i % 3) * 0.07}>
                  <Card hover className="p-6">
                    <div className="mb-2 flex items-center justify-between"><h2 className="font-display text-3xl font-semibold">{c.code}</h2>
                      <div className="text-end"><div className="text-[11px] text-faint">{t(L("Overall", "Global", "الإجمالي"))}</div><Counter value={c.overall} className="font-display text-3xl font-semibold text-gold" /></div></div>
                    <Radar size={300} axes={[c.axes.rates, c.axes.inflation, c.axes.growth, c.axes.labour, c.axes.sentiment, c.axes.surprise].map((value, k) => ({ label: t(axesLabels[k]), value }))} />
                    {i === 0 && <Badge tone="up">{t(L("Strongest backdrop", "Contexte le plus solide", "الخلفية الأقوى"))}</Badge>}{i === sorted.length - 1 && <Badge tone="down">{t(L("Weakest backdrop", "Contexte le plus faible", "الخلفية الأضعف"))}</Badge>}
                  </Card>
                </Reveal>
              ))}
            </div>
          );
        }}
      </Resolve>
    </>
  );
}
