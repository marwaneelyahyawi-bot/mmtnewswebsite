import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { alerts, notifications } from "@/db/schema";
import { AlertForm } from "@/components/alerts/AlertForm";
import { LockedPage } from "@/components/gate";
import { GhostRows } from "@/components/ui/ghosts";
import { Badge, Card, EmptyState, PageHeader, SectionTitle, btn } from "@/components/ui/primitives";
import { Bell } from "@/components/ui/icons";
import { INDICATORS, getIndicator } from "@/config/indicators";
import { MARKETS } from "@/config/markets";
import { deleteAlertAction, readNotificationsAction, toggleAlertAction } from "@/lib/actions";
import { L, fmtDate, tx } from "@/i18n";
import { getT } from "@/i18n/server";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Alerts" };

export default async function AlertsPage({ searchParams }: { searchParams: Promise<{ indicator?: string }> }) {
  const { t, locale } = await getT();
  const v = await getViewer();
  const title = t(L("Custom alerts", "Alertes personnalisées", "التنبيهات المخصصة"));
  const subtitle = t(L("Get reminded shortly before the releases you care about, in the app and by e-mail.", "Soyez prévenu peu avant les publications qui comptent, dans l'application et par e-mail.", "احصل على تذكير قبل الإصدارات التي تهمك بوقت قصير، في التطبيق وبالبريد."));
  if (!v.can("alerts")) return <LockedPage feature="alerts" title={title} desc={subtitle} ghost={<Card className="p-6"><GhostRows rows={3} /></Card>} />;
  if (!v.user) redirect("/login?next=/alerts");
  const [mine, notes] = await Promise.all([
    db.select().from(alerts).where(eq(alerts.userId, v.user.id)).orderBy(desc(alerts.createdAt)),
    db.select().from(notifications).where(eq(notifications.userId, v.user.id)).orderBy(desc(notifications.createdAt)).limit(10),
  ]);
  const { indicator } = await searchParams;
  return (
    <>
      <PageHeader eyebrow="Pro" title={title} desc={subtitle} actions={<Badge tone="gold">{mine.length} / {v.limits.alerts}</Badge>} />
      <AlertForm indicators={INDICATORS.map((i) => ({ id: i.id, label: `${i.short} · ${tx(i.name, locale)}` }))} markets={MARKETS.map((m) => ({ slug: m.slug, label: m.symbol }))} defaultIndicator={indicator} />
      <SectionTitle title={t(L("Your alerts", "Vos alertes", "تنبيهاتك"))} />
      {mine.length === 0 ? <EmptyState icon={<Bell className="size-5" />} title={t(L("No alerts yet", "Aucune alerte", "لا توجد تنبيهات بعد"))} desc={t(L("Create your first reminder above. We'll notify you shortly before the release.", "Créez votre premier rappel ci-dessus. Nous vous préviendrons peu avant la publication.", "أنشئ أول تذكير أعلاه. سننبّهك قبل الإصدار بوقت قصير."))} /> : (
        <div className="space-y-2.5">{mine.map((a) => (
          <Card key={a.id} className="flex flex-wrap items-center gap-4 p-4">
            <div className="min-w-0 flex-1"><div className="font-medium">{a.indicatorId && getIndicator(a.indicatorId) ? tx(getIndicator(a.indicatorId)!.name, locale) : "—"}</div>
              <div className="text-xs text-faint">{a.marketSlug && `${MARKETS.find((m) => m.slug === a.marketSlug)?.symbol} · `}{a.leadMinutes >= 60 ? `${a.leadMinutes / 60} h` : `${a.leadMinutes} min`} {t(L("before", "avant", "قبل"))}</div></div>
            <Badge tone={a.active ? "up" : "muted"}>{a.active ? t(L("Active", "Active", "نشط")) : t(L("Paused", "En pause", "متوقف"))}</Badge>
            <form action={toggleAlertAction.bind(null, a.id, !a.active)}><button className={btn("ghost", "sm")}>{a.active ? t(L("Pause", "Pause", "إيقاف")) : t(L("Resume", "Reprendre", "استئناف"))}</button></form>
            <form action={deleteAlertAction.bind(null, a.id)}><button className={btn("ghost", "sm")} aria-label="Delete">✕</button></form>
          </Card>))}</div>
      )}
      <SectionTitle title={t(L("Recent notifications", "Notifications récentes", "آخر الإشعارات"))} action={notes.some((n) => !n.readAt) && <form action={readNotificationsAction}><button className={btn("ghost", "sm")}>{t(L("Mark all read", "Tout marquer comme lu", "تعليم الكل كمقروء"))}</button></form>} />
      {notes.length === 0 ? <p className="text-sm text-muted">{t(L("Nothing yet. Notifications appear here when an alert fires.", "Rien pour l'instant. Les notifications apparaissent ici quand une alerte se déclenche.", "لا شيء بعد. تظهر الإشعارات هنا عند إطلاق تنبيه."))}</p> : (
        <div className="space-y-2">{notes.map((n) => <Card key={n.id} className="p-4"><div className="flex items-center justify-between gap-3"><span className="font-medium">{!n.readAt && <span className="me-2 inline-block size-2 rounded-full bg-gold" />}{n.title}</span><span className="text-xs text-faint">{fmtDate(n.createdAt, locale, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span></div><p className="mt-1 text-sm text-muted">{n.body}</p></Card>)}</div>
      )}
    </>
  );
}
