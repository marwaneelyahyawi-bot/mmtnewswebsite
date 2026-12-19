import type { Metadata } from "next";
import { LockedPage } from "@/components/gate";
import { GhostRows } from "@/components/ui/ghosts";
import { Badge, Card, PageHeader } from "@/components/ui/primitives";
import { Resolve } from "@/components/ui/Resolve";
import { MARKETS } from "@/config/markets";
import { getScenarios } from "@/data/providers/analysis";
import { L, fmtDate } from "@/i18n";
import { getT } from "@/i18n/server";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "News impact scenarios" };

export default async function ScenariosPage() {
  const { t, locale } = await getT();
  const v = await getViewer();
  const title = t(L("News impact scenarios", "Scénarios d'impact des actualités", "سيناريوهات أثر الأخبار"));
  const desc = t(L("How a headline could play out: the context, a base case, and what would push the story either way.", "Comment un titre pourrait se dérouler : le contexte, un scénario central et ce qui ferait basculer l'histoire.", "كيف قد يتطور خبر ما: السياق والسيناريو الأساسي وما قد يدفع القصة في أي اتجاه."));
  if (!v.can("news_scenarios")) return <LockedPage feature="news_scenarios" title={title} desc={desc} ghost={<Card className="p-6"><GhostRows rows={3} /></Card>} />;
  const r = await getScenarios(locale);
  return (
    <>
      <PageHeader eyebrow="Pro" title={title} desc={desc} />
      <Resolve result={r} title={L("No scenarios published yet", "Aucun scénario publié", "لا توجد سيناريوهات منشورة بعد")} desc={L("Scenario write-ups for important headlines will be listed here.", "Les analyses de scénarios pour les titres importants seront listées ici.", "ستُدرج هنا تحليلات السيناريوهات للعناوين المهمة.")} ghost={<GhostRows rows={3} />}>
        {(items) => (
          <div className="space-y-5">
            {items.map(({ key, data: s }) => (
              <Card key={key} className="p-6">
                <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-faint">{s.markets?.map((m) => <Badge key={m} tone="gold">{MARKETS.find((x) => x.slug === m)?.symbol ?? m}</Badge>)}<span>{fmtDate(s.publishedAt, locale, { day: "numeric", month: "long", year: "numeric" })}</span></div>
                <h2 className="font-display text-2xl font-semibold">{s.headline}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">{s.context}</p>
                <div className="mt-5 grid gap-3 md:grid-cols-3">
                  {([["warn", L("Base case", "Scénario central", "السيناريو الأساسي"), s.base], ["up", L("Upside path", "Trajectoire favorable", "المسار الإيجابي"), s.upside], ["down", L("Downside path", "Trajectoire défavorable", "المسار السلبي"), s.downside]] as const).map(([tone, lab, body]) => (
                    <div key={tone} className="rounded-xl border border-line bg-surface-2/40 p-4"><Badge tone={tone} className="mb-2">{t(lab)}</Badge><p className="text-sm leading-relaxed">{body}</p></div>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        )}
      </Resolve>
    </>
  );
}
