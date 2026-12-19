import type { Metadata } from "next";
import Link from "next/link";
import { LockedPage } from "@/components/gate";
import { GhostRows } from "@/components/ui/ghosts";
import { Card, PageHeader } from "@/components/ui/primitives";
import { Resolve } from "@/components/ui/Resolve";
import { MARKETS } from "@/config/markets";
import { getSentiment } from "@/data/providers/analysis";
import { L, fmtDate } from "@/i18n";
import { getT } from "@/i18n/server";
import { ui } from "@/i18n/ui";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Market sentiment" };

export default async function SentimentPage() {
  const { t, locale } = await getT();
  const v = await getViewer();
  const title = t(L("Market sentiment", "Sentiment de marché", "معنويات السوق"));
  const desc = t(L("A reading of how the mood around each market leans, from deeply bearish to strongly bullish.", "Une lecture de l'humeur autour de chaque marché, de très baissière à fortement haussière.", "قراءة لمزاج كل سوق، من هبوطي للغاية إلى صعودي قوي."));
  if (!v.can("sentiment")) return <LockedPage feature="sentiment" title={title} desc={desc} ghost={<Card className="p-6"><GhostRows rows={6} /></Card>} />;
  const r = await getSentiment();
  return (
    <>
      <PageHeader eyebrow="Pro" title={title} desc={desc} />
      <Resolve result={r} title={L("Sentiment readings are being prepared", "Les lectures de sentiment sont en préparation", "قراءات المعنويات قيد الإعداد")} ghost={<GhostRows rows={5} />}>
        {(d) => (
          <>
            <Card className="divide-y divide-line">
              {d.items.map((i, k) => {
                const m = MARKETS.find((x) => x.slug === i.marketSlug);
                if (!m) return null;
                return (
                  <div key={i.marketSlug} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-6">
                    <Link href={`/markets/${m.slug}`} className="w-36 shrink-0 font-display text-xl font-semibold hover:text-gold">{m.symbol}</Link>
                    <div className="relative h-2.5 flex-1 rounded-full bg-surface-2" aria-label={`${i.score}`}>
                      <span className="absolute inset-y-0 start-1/2 w-px bg-line" />
                      <span className={`absolute inset-y-0 rounded-full ${i.score >= 0 ? "bg-up" : "bg-down"}`} style={{ insetInlineStart: i.score >= 0 ? "50%" : `${50 + i.score / 2}%`, width: `${Math.abs(i.score) / 2}%`, transition: "width .8s", animationDelay: `${k * 60}ms` }} />
                    </div>
                    <div className="num w-14 text-end text-lg font-semibold">{i.score > 0 ? "+" : ""}{i.score}</div>
                    {i.note && <p className="max-w-xs text-xs text-muted">{i.note}</p>}
                  </div>
                );
              })}
            </Card>
            <div className="mt-3 flex justify-between text-xs text-faint"><span>{t(ui.bearish)} (−100)</span><span>{t(L("Updated", "Mis à jour", "آخر تحديث"))} {fmtDate(d.updatedAt, locale, { day: "numeric", month: "short", year: "numeric" })}</span><span>{t(ui.bullish)} (+100)</span></div>
          </>
        )}
      </Resolve>
    </>
  );
}
