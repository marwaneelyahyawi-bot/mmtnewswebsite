import Link from "next/link";
import { Badge, Card } from "@/components/ui/primitives";
import { biasLabel, biasTone } from "@/components/data";
import { CENTRAL_BANKS, COUNTRIES, MARKETS } from "@/config/markets";
import { WIDGET_LABEL, type WidgetType } from "@/config/widgets";
import { surpriseIndex } from "@/data/derive";
import { getCalendar } from "@/data/providers/calendar";
import { getCentralBanks, getMarketAnalysis, getSentiment } from "@/data/providers/analysis";
import { getNews } from "@/data/providers/news";
import { L, fmtDate, fmtNum, tx, type Locale } from "@/i18n";

const Empty = ({ locale }: { locale: Locale }) => <p className="text-sm text-faint">{tx(L("No data to show yet.", "Pas encore de données à afficher.", "لا توجد بيانات لعرضها بعد."), locale)}</p>;

export async function Widget({ type, ref_, locale }: { type: WidgetType; ref_?: string; locale: Locale }) {
  const title = tx(WIDGET_LABEL[type], locale);
  let body: React.ReactNode = <Empty locale={locale} />;
  if (type === "market") {
    const m = MARKETS.find((x) => x.slug === ref_);
    if (m) {
      const a = await getMarketAnalysis(m.slug, locale);
      body = <Link href={`/markets/${m.slug}`} className="block"><div className="font-display text-3xl font-semibold">{m.symbol}</div><div className="text-sm text-muted">{tx(m.name, locale)}</div><div className="mt-3">{a.status === "ok" ? <Badge tone={biasTone(a.data.bias)}>{tx(biasLabel(a.data.bias), locale)}</Badge> : <Badge>{tx(L("Outlook pending", "Perspective à venir", "النظرة قيد الإعداد"), locale)}</Badge>}</div></Link>;
    }
  } else if (type === "calendar") {
    const r = await getCalendar({ from: new Date(), to: new Date(Date.now() + 3 * 86400_000) });
    if (r.status === "ok" && r.data.length) body = <ul className="space-y-2 text-sm">{r.data.filter((e) => e.importance >= 2).slice(0, 5).map((e) => <li key={e.id} className="flex gap-2"><span className="num text-muted">{fmtDate(e.at, locale, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span><Badge>{e.country}</Badge><span className="truncate">{e.title}</span></li>)}</ul>;
  } else if (type === "sentiment") {
    const r = await getSentiment();
    if (r.status === "ok") body = <ul className="space-y-1.5 text-sm">{r.data.items.slice(0, 6).map((i) => <li key={i.marketSlug} className="flex justify-between"><span>{MARKETS.find((m) => m.slug === i.marketSlug)?.symbol}</span><span className="num font-semibold">{i.score > 0 ? "+" : ""}{i.score}</span></li>)}</ul>;
  } else if (type === "central_banks") {
    const r = await getCentralBanks(locale);
    if (r.status === "ok") body = <ul className="space-y-1.5 text-sm">{r.data.banks.map((b) => <li key={b.id} className="flex justify-between"><span>{CENTRAL_BANKS[b.id]?.short ?? b.id}</span><span className="num font-semibold">{fmtNum(b.policyRate, locale, { minimumFractionDigits: 2 })}%</span></li>)}</ul>;
  } else if (type === "news") {
    const r = await getNews(4);
    if (r.status === "ok") body = <ul className="space-y-2 text-sm">{r.data.map((n) => <li key={n.id}><a href={n.url} target="_blank" rel="noopener noreferrer" className="line-clamp-2 hover:text-gold">{n.title}</a></li>)}</ul>;
  } else if (type === "surprise") {
    const now = Date.now();
    const r = await getCalendar({ from: new Date(now - 30 * 86400_000), to: new Date(now) });
    if (r.status === "ok") { const x = Object.entries(surpriseIndex(r.data)); if (x.length) body = <ul className="space-y-1.5 text-sm">{x.slice(0, 6).map(([c, s]) => <li key={c} className="flex justify-between"><span>{COUNTRIES[c] ? tx(COUNTRIES[c], locale) : c}</span><span className="num font-semibold">{s.score > 0 ? "+" : ""}{s.score}</span></li>)}</ul>; }
  }
  return <Card className="h-full p-5"><h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-gold">{title}</h3>{body}</Card>;
}
