import type { Metadata } from "next";
import { NewsImpact } from "@/components/ai/NewsImpact";
import { Badge, Card, PageHeader } from "@/components/ui/primitives";
import { Resolve } from "@/components/ui/Resolve";
import { GhostRows } from "@/components/ui/ghosts";
import { ArrowUpRight } from "@/components/ui/icons";
import { getNews } from "@/data/providers/news";
import { L, fmtDate } from "@/i18n";
import { getT } from "@/i18n/server";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "News summaries" };

export default async function NewsPage() {
  const { t, locale } = await getT();
  const v = await getViewer();
  const news = await getNews(30);
  return (
    <>
      <PageHeader eyebrow={t(L("News", "Actualités", "الأخبار"))} title={t(L("News summaries", "Résumés d'actualités", "ملخصات الأخبار"))}
        desc={t(L("Short, neutral summaries of market-relevant headlines. Open the source for the full story.", "Résumés courts et neutres des titres pertinents pour les marchés. Ouvrez la source pour l'article complet.", "ملخصات قصيرة ومحايدة للعناوين المهمة للأسواق. افتح المصدر للقصة كاملة."))} />
      <Resolve result={news} title={L("No headlines right now", "Aucun titre pour le moment", "لا توجد عناوين حاليًا")} desc={L("Market-relevant news summaries will appear here as they are published.", "Les résumés d'actualités pertinentes pour les marchés apparaîtront ici dès leur publication.", "ستظهر هنا ملخصات الأخبار المهمة للأسواق فور نشرها.")} ghost={<GhostRows rows={4} />}>
        {(items) => (
          <div className="space-y-3">
            {items.map((n) => (
              <Card key={n.id} className="p-5">
                <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-faint"><Badge tone="gold">{n.source}</Badge><span>{fmtDate(n.publishedAt, locale, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span></div>
                <h2 className="font-display text-xl font-semibold leading-snug"><a href={n.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-start gap-1.5 hover:text-gold">{n.title}<ArrowUpRight className="mt-1.5 size-3.5 shrink-0 rtl:-scale-x-100" /></a></h2>
                {n.summary && <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{n.summary}</p>}
                <div className="mt-3"><NewsImpact headline={n.title} allowed={v.can("news_realtime")} /></div>
              </Card>
            ))}
          </div>
        )}
      </Resolve>
    </>
  );
}
