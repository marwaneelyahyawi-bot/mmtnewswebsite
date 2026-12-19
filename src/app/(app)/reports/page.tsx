import type { Metadata } from "next";
import Link from "next/link";
import { ReportList } from "@/components/data/ReportList";
import { LockedPage } from "@/components/gate";
import { GhostRows } from "@/components/ui/ghosts";
import { Card, PageHeader, btn } from "@/components/ui/primitives";
import { Resolve } from "@/components/ui/Resolve";
import { getReports } from "@/data/providers/analysis";
import { L } from "@/i18n";
import { getT } from "@/i18n/server";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Reports" };

export default async function ReportsPage({ searchParams }: { searchParams: Promise<{ kind?: string }> }) {
  const { t, locale } = await getT();
  const v = await getViewer();
  const title = t(L("Daily & weekly reports", "Rapports quotidiens et hebdomadaires", "التقارير اليومية والأسبوعية"));
  const desc = t(L("A clear read of the day and the week ahead: what happened, why it matters and what to watch.", "Une lecture claire du jour et de la semaine à venir : ce qui s'est passé, pourquoi c'est important et ce qu'il faut surveiller.", "قراءة واضحة لليوم والأسبوع القادم: ما حدث ولماذا يهم وما يجب مراقبته."));
  if (!v.can("reports")) return <LockedPage feature="reports" title={title} desc={desc} ghost={<Card className="p-6"><GhostRows rows={4} /></Card>} />;
  const kind = (await searchParams).kind === "weekly" ? "weekly" : "daily";
  const r = await getReports(kind === "weekly" ? "report_weekly" : "report_daily", locale);
  return (
    <>
      <PageHeader eyebrow="Pro" title={title} desc={desc} actions={<><Link href="?kind=daily" className={btn(kind === "daily" ? "primary" : "outline", "sm")}>{t(L("Daily", "Quotidien", "يومي"))}</Link><Link href="?kind=weekly" className={btn(kind === "weekly" ? "primary" : "outline", "sm")}>{t(L("Weekly", "Hebdomadaire", "أسبوعي"))}</Link></>} />
      <Resolve result={r} title={L("The next report is being written", "Le prochain rapport est en cours de rédaction", "التقرير القادم قيد الكتابة")} desc={L("Published reports will be listed here, newest first.", "Les rapports publiés seront listés ici, du plus récent au plus ancien.", "ستُدرج التقارير المنشورة هنا من الأحدث إلى الأقدم.")} ghost={<GhostRows rows={3} />}>
        {(items) => <ReportList items={items} locale={locale} />}
      </Resolve>
    </>
  );
}
