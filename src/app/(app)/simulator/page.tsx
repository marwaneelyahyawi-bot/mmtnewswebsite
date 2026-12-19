import type { Metadata } from "next";
import { AiRunner } from "@/components/ai/AiRunner";
import { runnerData } from "@/components/ai/runner-data";
import { LockedPage } from "@/components/gate";
import { GhostBars } from "@/components/ui/ghosts";
import { PageHeader } from "@/components/ui/primitives";
import { L } from "@/i18n";
import { getT } from "@/i18n/server";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "AI scenario simulator" };

export default async function SimulatorPage({ searchParams }: { searchParams: Promise<{ market?: string }> }) {
  const { t, locale } = await getT();
  const v = await getViewer();
  const title = t(L("AI scenario simulator", "Simulateur de scénarios IA", "محاكي السيناريوهات بالذكاء الاصطناعي"));
  const desc = t(L("Describe an event and see three paths: best, base and worst case for the market's fundamentals.", "Décrivez un événement et découvrez trois trajectoires : favorable, centrale et défavorable pour les fondamentaux du marché.", "صِف حدثًا وشاهد ثلاثة مسارات: الأفضل والأساسي والأسوأ لأساسيات السوق."));
  if (!v.can("simulator")) return <LockedPage feature="simulator" title={title} desc={desc} ghost={<div className="grid gap-4 md:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="card p-6"><GhostBars /></div>)}</div>} />;
  const { market } = await searchParams;
  return (
    <>
      <PageHeader eyebrow="Premium" title={title} desc={desc} />
      <AiRunner mode="simulate" {...runnerData(locale)} defaultMarket={market} cta={L("Simulate scenarios", "Simuler les scénarios", "حاكِ السيناريوهات")} />
    </>
  );
}
