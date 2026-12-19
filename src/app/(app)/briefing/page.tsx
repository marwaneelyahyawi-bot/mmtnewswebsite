import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { userPrefs } from "@/db/schema";
import { AiRunner } from "@/components/ai/AiRunner";
import { runnerData } from "@/components/ai/runner-data";
import { LockedPage } from "@/components/gate";
import { GhostRows } from "@/components/ui/ghosts";
import { Badge, PageHeader } from "@/components/ui/primitives";
import { MARKETS } from "@/config/markets";
import { L } from "@/i18n";
import { getT } from "@/i18n/server";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Personalised briefing" };

export default async function BriefingPage() {
  const { t, locale } = await getT();
  const v = await getViewer();
  const title = t(L("Your personalised briefing", "Votre briefing personnalisé", "إحاطتك الشخصية"));
  const desc = t(L("A short AI briefing built around the markets you watch: drivers, scheduled events and what data is missing.", "Un court briefing IA construit autour des marchés que vous suivez : moteurs, événements programmés et données manquantes.", "إحاطة قصيرة بالذكاء الاصطناعي مبنية على الأسواق التي تتابعها: المحركات والأحداث المجدولة والبيانات الناقصة."));
  if (!v.can("briefing")) return <LockedPage feature="briefing" title={title} desc={desc} ghost={<div className="card p-8"><GhostRows rows={4} /></div>} />;
  if (!v.user) redirect("/login?next=/briefing");
  const [p] = await db.select().from(userPrefs).where(eq(userPrefs.userId, v.user.id)).limit(1);
  const watched = (p?.watched ?? []).map((s) => MARKETS.find((m) => m.slug === s)?.symbol).filter(Boolean);
  return (
    <>
      <PageHeader eyebrow="Premium" title={title} desc={desc} actions={<div className="flex flex-wrap items-center gap-1.5"><span className="text-xs text-faint">{t(L("Watching", "Suivi", "تتابع"))}:</span>{watched.length ? watched.map((w) => <Badge key={w} tone="gold">{w}</Badge>) : <Badge>{t(L("none yet", "aucun", "لا شيء بعد"))}</Badge>}</div>} />
      <AiRunner mode="briefing" {...runnerData(locale)} cta={L("Generate my briefing", "Générer mon briefing", "أنشئ إحاطتي")} />
    </>
  );
}
