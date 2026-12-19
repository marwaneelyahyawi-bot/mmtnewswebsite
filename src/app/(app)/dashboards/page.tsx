import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { dashboards } from "@/db/schema";
import { AddWidget, CreateDashboard } from "@/components/dashboards/Controls";
import { Widget } from "@/components/dashboards/Widget";
import { LockedPage } from "@/components/gate";
import { GhostGrid } from "@/components/ui/ghosts";
import { Card, EmptyState, PageHeader, btn } from "@/components/ui/primitives";
import { MARKETS } from "@/config/markets";
import type { WidgetType } from "@/config/widgets";
import { deleteDashboardAction, removeWidgetAction } from "@/lib/actions";
import { L } from "@/i18n";
import { getT } from "@/i18n/server";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Custom dashboards" };

export default async function DashboardsPage() {
  const { t, locale } = await getT();
  const v = await getViewer();
  const title = t(L("Custom dashboards", "Tableaux de bord personnalisés", "لوحات مخصصة"));
  const subtitle = t(L("Compose your own views from market cards, calendar, sentiment, central banks, news and surprise widgets. Create as many as you like.", "Composez vos propres vues avec des cartes de marché, calendrier, sentiment, banques centrales, actualités et surprises. Créez-en autant que vous voulez.", "ركّب لوحاتك من بطاقات الأسواق والتقويم والمعنويات والبنوك المركزية والأخبار والمفاجآت. أنشئ ما تشاء منها."));
  if (!v.can("dashboards")) return <LockedPage feature="dashboards" title={title} desc={subtitle} ghost={<Card className="p-6"><GhostGrid n={4} /></Card>} />;
  if (!v.user) redirect("/login?next=/dashboards");
  const list = await db.select().from(dashboards).where(eq(dashboards.userId, v.user.id)).orderBy(desc(dashboards.createdAt));
  return (
    <>
      <PageHeader eyebrow="Premium" title={title} desc={subtitle} actions={<CreateDashboard />} />
      {list.length === 0 ? <EmptyState title={t(L("Create your first dashboard", "Créez votre premier tableau", "أنشئ لوحتك الأولى"))} desc={t(L("Name it above, then add the widgets you want to see.", "Nommez-le ci-dessus, puis ajoutez les widgets que vous voulez voir.", "سمِّها أعلاه ثم أضف العناصر التي تريد رؤيتها."))} /> : (
        <div className="space-y-10">
          {list.map((d) => (
            <section key={d.id} aria-labelledby={d.id}>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 id={d.id} className="font-display text-3xl font-semibold">{d.name}</h2>
                <div className="flex flex-wrap items-center gap-2"><AddWidget id={d.id} markets={MARKETS.map((m) => ({ slug: m.slug, symbol: m.symbol }))} /><form action={deleteDashboardAction.bind(null, d.id)}><button className={btn("ghost", "sm")}>{t(L("Delete", "Supprimer", "حذف"))}</button></form></div></div>
              {d.widgets.length === 0 ? <p className="text-sm text-muted">{t(L("Empty dashboard. Add a widget.", "Tableau vide. Ajoutez un widget.", "لوحة فارغة. أضف عنصرًا."))}</p> : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{d.widgets.map((w, i) => (
                  <div key={i} className="group relative"><Widget type={w.type as WidgetType} ref_={w.ref} locale={locale} />
                    <form action={removeWidgetAction.bind(null, d.id, i)} className="absolute end-3 top-3 opacity-0 transition group-hover:opacity-100 focus-within:opacity-100"><button aria-label="Remove" className="grid size-7 place-items-center rounded-full bg-surface-2 text-xs text-muted hover:text-down">✕</button></form></div>))}</div>
              )}
            </section>
          ))}
        </div>
      )}
    </>
  );
}
