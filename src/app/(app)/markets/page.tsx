import type { Metadata } from "next";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { userPrefs } from "@/db/schema";
import { MarketsGrid, type MarketCardData } from "@/components/markets/MarketsGrid";
import { PageHeader } from "@/components/ui/primitives";
import { CATEGORIES, DRIVERS, MARKETS, type MarketCategory } from "@/config/markets";
import { getMarketAnalysis } from "@/data/providers/analysis";
import { getQuotes } from "@/data/providers/prices";
import { L, fmtNum } from "@/i18n";
import { getT } from "@/i18n/server";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Markets" };

export default async function MarketsPage() {
  const { t, locale } = await getT();
  const v = await getViewer();
  const [quotes, analyses, prefs] = await Promise.all([
    getQuotes(),
    Promise.all(MARKETS.map((m) => getMarketAnalysis(m.slug, locale))),
    v.user ? db.select().from(userPrefs).where(eq(userPrefs.userId, v.user.id)).limit(1) : Promise.resolve([]),
  ]);
  const watched = new Set(prefs[0]?.watched ?? []);
  const q = quotes.status === "ok" ? quotes.data : {};
  const items: MarketCardData[] = MARKETS.map((m, i) => {
    const a = analyses[i];
    const x = q[m.slug];
    return {
      slug: m.slug, symbol: m.symbol, name: t(m.name), category: m.category, categoryLabel: t(CATEGORIES[m.category]),
      drivers: m.drivers.map(([id]) => t(DRIVERS[id].title)), bias: a.status === "ok" ? a.data.bias : null,
      price: x ? fmtNum(x.price, locale, { maximumFractionDigits: 4 }) : null, changePct: x ? x.changePct : null, watched: watched.has(m.slug),
    };
  });
  const cats = [...new Set(MARKETS.map((m) => m.category))] as MarketCategory[];
  return (
    <>
      <PageHeader eyebrow={t(L("Markets", "Marchés", "الأسواق"))} title={t(L("Every market, one question: what do the fundamentals say?", "Chaque marché, une question : que disent les fondamentaux ?", "كل سوق، وسؤال واحد: ماذا تقول الأساسيات؟"))}
        desc={t(L("Open a market to see its key drivers, central bank stance, latest data, upcoming catalysts and a fundamental outlook, framed for learning.", "Ouvrez un marché pour voir ses moteurs, la position des banques centrales, les dernières données, les catalyseurs à venir et une perspective fondamentale, pensée pour apprendre.", "افتح سوقًا لترى محركاته وموقف البنوك المركزية وآخر البيانات والمحفزات القادمة ونظرة أساسية، مصاغة للتعلّم."))} />
      <MarketsGrid items={items} categories={cats.map((c) => ({ id: c, label: t(CATEGORIES[c]) }))} loggedIn={!!v.user} />
    </>
  );
}
