import Link from "next/link";
import { MARKETS } from "@/config/markets";
import { getQuotes } from "@/data/providers/prices";
import { getT } from "@/i18n/server";
import { fmtNum } from "@/i18n";
import { cn } from "@/lib/utils";

/** Live-style ticker. Shows quotes when the price slot is filled, otherwise a calm market index (no fake numbers). */
export async function Ticker() {
  const { t, locale } = await getT();
  const q = await getQuotes();
  const quotes = q.status === "ok" ? q.data : {};
  const render = (prefix: string) => MARKETS.map((m) => {
    const x = quotes[m.slug];
    return (
      <Link key={prefix + m.slug} href={`/markets/${m.slug}`} className="flex shrink-0 items-center gap-2 px-5 py-2 text-xs transition-colors hover:bg-gold-soft">
        <span className="font-semibold tracking-wide">{m.symbol}</span>
        {x ? (
          <>
            <span className="num text-muted">{fmtNum(x.price, locale, { maximumFractionDigits: 4 })}</span>
            <span className={cn("num", x.changePct >= 0 ? "text-up" : "text-down")}>{x.changePct >= 0 ? "▲" : "▼"} {fmtNum(Math.abs(x.changePct), locale, { maximumFractionDigits: 2 })}%</span>
          </>
        ) : (
          <span className="text-faint">{t(m.name)}</span>
        )}
      </Link>
    );
  });
  return (
    <div className="overflow-hidden border-b border-line bg-surface/50" aria-label="Markets">
      <div className="marquee" aria-hidden={false}>
        <div className="flex">{render("a")}</div>
        <div className="flex" aria-hidden>{render("b")}</div>
      </div>
    </div>
  );
}
