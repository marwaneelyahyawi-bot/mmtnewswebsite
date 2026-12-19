import type { Metadata } from "next";
import { ReportList } from "@/components/data/ReportList";
import { LockedPage } from "@/components/gate";
import { GhostRows } from "@/components/ui/ghosts";
import { Card, PageHeader } from "@/components/ui/primitives";
import { Resolve } from "@/components/ui/Resolve";
import { getReports } from "@/data/providers/analysis";
import { L } from "@/i18n";
import { getT } from "@/i18n/server";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Institutional-style reports" };

export default async function InstitutionalPage() {
  const { t, locale } = await getT();
  const v = await getViewer();
  const title = t(L("Institutional-style reports", "Rapports de style institutionnel", "تقارير بأسلوب مؤسسي"));
  const desc = t(L("Long-form macro research with structure, evidence and sourcing, written for deeper understanding.", "Recherche macro approfondie, structurée, étayée et sourcée, rédigée pour une compréhension profonde.", "أبحاث كلية مطوّلة منظمة وموثّقة بالمصادر، مكتوبة لفهم أعمق."));
  if (!v.can("institutional")) return <LockedPage feature="institutional" title={title} desc={desc} ghost={<Card className="p-6"><GhostRows rows={4} /></Card>} />;
  const r = await getReports("report_institutional", locale);
  return (
    <>
      <PageHeader eyebrow="Premium" title={title} desc={desc} />
      <Resolve result={r} title={L("The next research note is in preparation", "La prochaine note de recherche est en préparation", "المذكرة البحثية القادمة قيد الإعداد")} ghost={<GhostRows rows={3} />}>{(items) => <ReportList items={items} locale={locale} />}</Resolve>
    </>
  );
}
