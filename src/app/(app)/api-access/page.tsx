import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { apiKeys } from "@/db/schema";
import { CreateKey } from "@/components/api/ApiKeys";
import { LockedPage } from "@/components/gate";
import { GhostRows } from "@/components/ui/ghosts";
import { Badge, Card, PageHeader, SectionTitle, btn } from "@/components/ui/primitives";
import { LIMITS } from "@/config/entitlements";
import { SITE } from "@/config/site";
import { revokeApiKeyAction } from "@/lib/actions";
import { L, fmtDate } from "@/i18n";
import { getT } from "@/i18n/server";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "API access" };

export default async function ApiAccessPage() {
  const { t, locale } = await getT();
  const v = await getViewer();
  const title = t(L("API access", "Accès API", "الوصول عبر API"));
  const subtitle = t(L("Pull markets and calendar data into your own tools with a simple REST API.", "Intégrez marchés et calendrier à vos propres outils via une API REST simple.", "اسحب بيانات الأسواق والتقويم إلى أدواتك عبر واجهة REST بسيطة."));
  if (!v.can("api")) return <LockedPage feature="api" title={title} desc={subtitle} ghost={<Card className="p-6"><GhostRows rows={3} /></Card>} />;
  if (!v.user) redirect("/login?next=/api-access");
  const keys = await db.select().from(apiKeys).where(eq(apiKeys.userId, v.user.id)).orderBy(desc(apiKeys.createdAt));
  const code = (s: string) => <pre dir="ltr" className="overflow-x-auto rounded-xl bg-bg p-4 text-xs leading-relaxed text-muted">{s}</pre>;
  return (
    <>
      <PageHeader eyebrow="Premium" title={title} desc={subtitle} actions={<Badge tone="gold">{LIMITS.premium.apiPerDay} {t(L("requests / day", "requêtes / jour", "طلب / يوم"))}</Badge>} />
      <CreateKey />
      <SectionTitle title={t(L("Your keys", "Vos clés", "مفاتيحك"))} />
      {keys.length === 0 ? <p className="text-sm text-muted">{t(L("No keys yet.", "Aucune clé pour l'instant.", "لا توجد مفاتيح بعد."))}</p> : (
        <div className="space-y-2">{keys.map((k) => (
          <Card key={k.id} className="flex flex-wrap items-center gap-4 p-4"><div className="min-w-0 flex-1"><div className="font-medium">{k.name}</div><div dir="ltr" className="text-xs text-faint">{k.prefix}… · {fmtDate(k.createdAt, locale, { day: "numeric", month: "short", year: "numeric" })}{k.lastUsedAt && ` · ${t(L("last used", "dernière utilisation", "آخر استخدام"))} ${fmtDate(k.lastUsedAt, locale, { day: "numeric", month: "short" })}`}</div></div>
            {k.revokedAt ? <Badge tone="down">{t(L("Revoked", "Révoquée", "مُلغى"))}</Badge> : <form action={revokeApiKeyAction.bind(null, k.id)}><button className={btn("outline", "sm")}>{t(L("Revoke", "Révoquer", "إلغاء"))}</button></form>}</Card>))}</div>
      )}
      <SectionTitle title={t(L("Quick start", "Démarrage rapide", "بداية سريعة"))} />
      <div className="space-y-3">
        {code(`curl -H "Authorization: Bearer mmt_your_key" \\\n  "${SITE.url}/api/v1/markets?lang=en"`)}
        {code(`curl -H "Authorization: Bearer mmt_your_key" \\\n  "${SITE.url}/api/v1/calendar?from=2026-01-05&to=2026-01-12"`)}
        <p className="text-xs text-faint">{t(L("Responses are JSON: { data, disclaimer }. Errors return { error } with an HTTP status (401 invalid key, 402 plan, 429 limits). Content is educational and not investment advice.", "Les réponses sont en JSON : { data, disclaimer }. Les erreurs renvoient { error } avec un statut HTTP (401 clé invalide, 402 offre, 429 limites). Contenu éducatif, pas un conseil en investissement.", "الاستجابات بصيغة JSON: { data, disclaimer }. الأخطاء تعيد { error } مع رمز HTTP (401 مفتاح غير صالح، 402 الباقة، 429 الحدود). المحتوى تعليمي وليس نصيحة استثمارية."))}</p>
      </div>
    </>
  );
}
