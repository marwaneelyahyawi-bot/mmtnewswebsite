import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EventsTable, ImpactMeter } from "@/components/data";
import { Badge, ButtonLink, Card, EmptyState, SectionTitle } from "@/components/ui/primitives";
import { ExplainToggle } from "@/components/ui/ExplainToggle";
import { Term } from "@/components/ui/Term";
import { GhostLine } from "@/components/ui/ghosts";
import { Lock } from "@/components/ui/icons";
import { getIndicator } from "@/config/indicators";
import { MARKETS } from "@/config/markets";
import { getCalendar } from "@/data/providers/calendar";
import { L } from "@/i18n";
import { getT } from "@/i18n/server";
import { getViewer } from "@/lib/viewer";

const TERMS: Record<string, string[]> = { cpi: ["core", "base_effect", "surprise"], pce: ["core", "consensus"], nfp: ["consensus", "surprise"], rate_decision: ["hawkish", "dovish", "dot_plot", "bps"], gdp: ["soft_landing", "consensus"], pmi: ["consensus"] };

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const i = getIndicator((await params).id);
  return { title: i ? i.short : "Indicator" };
}

export default async function IndicatorPage({ params }: { params: Promise<{ id: string }> }) {
  const ind = getIndicator((await params).id);
  if (!ind) notFound();
  const { t, locale } = await getT();
  const v = await getViewer();
  const now = Date.now();
  const cal = await getCalendar({ from: new Date(now - 90 * 86400_000), to: new Date(now) });
  const releases = cal.status === "ok" ? cal.data.filter((e) => e.indicatorId === ind.id && e.actual).sort((a, b) => b.at.localeCompare(a.at)).slice(0, 8) : [];
  return (
    <>
      <nav className="mb-5 text-sm text-faint"><Link href="/indicators" className="hover:text-gold">{t(L("Indicators", "Indicateurs", "المؤشرات"))}</Link> / {ind.short}</nav>
      <header className="mb-8">
        <div className="mb-3 flex items-center gap-3"><Badge tone="gold">{ind.short}</Badge><span className="text-sm text-muted">{t(ind.freq)}</span><ImpactMeter level={ind.importance} locale={locale} /></div>
        <h1 className="font-display text-4xl font-semibold sm:text-5xl">{t(ind.name)}</h1>
      </header>

      <Card className="mb-8 p-6 sm:p-8"><ExplainToggle simple={t(ind.simple)} detail={t(ind.detail)} /></Card>

      <div className="grid gap-5 md:grid-cols-2">
        <Card className="p-6"><h2 className="mb-2 font-display text-2xl font-semibold">{t(L("Why it matters", "Pourquoi c'est important", "لماذا هو مهم"))}</h2><p className="leading-relaxed text-muted">{t(ind.why)}</p></Card>
        <Card className="p-6"><h2 className="mb-2 font-display text-2xl font-semibold">{t(L("How markets read it", "Comment les marchés le lisent", "كيف تقرؤه الأسواق"))}</h2><p className="leading-relaxed text-muted">{t(ind.reading)}</p></Card>
      </div>

      {(TERMS[ind.id] ?? ["consensus"]).length > 0 && (
        <p className="mt-5 text-sm text-muted">{t(L("Key terms:", "Termes clés :", "مصطلحات أساسية:"))}{" "}{(TERMS[ind.id] ?? ["consensus"]).map((id, k) => <span key={id}>{k > 0 && " · "}<Term id={id}>{id.replace("_", " ")}</Term></span>)}</p>
      )}

      <SectionTitle title={t(L("Markets that react", "Marchés concernés", "الأسواق المتأثرة"))} />
      <div className="flex flex-wrap gap-2">{ind.markets.map((s) => MARKETS.find((m) => m.slug === s)).filter(Boolean).map((m) => <Link key={m!.slug} href={`/markets/${m!.slug}`} className="rounded-full border border-line px-4 py-2 text-sm transition hover:border-gold hover:text-gold">{m!.symbol}</Link>)}</div>

      <SectionTitle title={t(L("Recent releases", "Publications récentes", "الإصدارات الأخيرة"))} desc={t(L("Actual vs Forecast vs Previous over the last 90 days.", "Réel vs Prévision vs Précédent sur les 90 derniers jours.", "الفعلي مقابل المتوقع والسابق خلال آخر 90 يومًا."))} />
      {releases.length ? <EventsTable events={releases} locale={locale} showDate /> : <EmptyState title={t(L("No recent releases to show", "Aucune publication récente à afficher", "لا توجد إصدارات حديثة لعرضها"))} desc={t(L("Releases of this indicator will be listed here once they are published.", "Les publications de cet indicateur seront listées ici dès leur parution.", "ستُدرج إصدارات هذا المؤشر هنا فور نشرها."))} ghost={<GhostLine />} />}

      <div className="mt-8 flex flex-wrap gap-3">
        <ButtonLink href={v.can("historical") ? `/historical?indicator=${ind.id}` : "/pricing"} variant="outline" size="sm">{!v.can("historical") && <Lock className="size-3.5" />}{t(L("View history", "Voir l'historique", "عرض التاريخ"))}</ButtonLink>
        <ButtonLink href={v.can("alerts") ? `/alerts?indicator=${ind.id}` : "/pricing"} variant="outline" size="sm">{!v.can("alerts") && <Lock className="size-3.5" />}{t(L("Remind me before release", "Me prévenir avant la publication", "ذكّرني قبل الإصدار"))}</ButtonLink>
        <ButtonLink href={`/assistant?q=${encodeURIComponent(t(ind.name))}`} variant="ghost" size="sm" arrow>{t(L("Ask the assistant", "Demander à l'assistant", "اسأل المساعد"))}</ButtonLink>
      </div>
    </>
  );
}
