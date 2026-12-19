"use client";
import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useT } from "@/i18n/client";
import { L } from "@/i18n";
import { ui } from "@/i18n/ui";
import { toggleWatchAction } from "@/lib/actions";
import { Badge } from "@/components/ui/primitives";
import { Star } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

export interface MarketCardData {
  slug: string; symbol: string; name: string; category: string; categoryLabel: string; drivers: string[];
  bias: "bullish" | "neutral" | "bearish" | null; price: string | null; changePct: number | null; watched: boolean;
}

export function MarketsGrid({ items, categories, loggedIn }: { items: MarketCardData[]; categories: { id: string; label: string }[]; loggedIn: boolean }) {
  const { t } = useT();
  const [cat, setCat] = useState("all");
  const [q, setQ] = useState("");
  const [, start] = useTransition();
  const [watch, setWatch] = useState(() => new Set(items.filter((i) => i.watched).map((i) => i.slug)));
  const shown = useMemo(() => items.filter((i) => (cat === "all" || i.category === cat) && (!q || (i.symbol + i.name).toLowerCase().includes(q.toLowerCase()))), [items, cat, q]);
  const biasLabel = { bullish: ui.bullish, neutral: ui.neutral, bearish: ui.bearish };
  const biasTone = { bullish: "up", neutral: "warn", bearish: "down" } as const;
  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center gap-2">
        {[{ id: "all", label: t(ui.all) }, ...categories].map((c) => (
          <button key={c.id} onClick={() => setCat(c.id)} aria-pressed={cat === c.id} className={cn("rounded-full border px-4 py-1.5 text-sm transition", cat === c.id ? "border-gold bg-gold text-on-gold font-medium" : "border-line text-muted hover:border-gold/50 hover:text-fg")}>{c.label}</button>
        ))}
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t(L("Filter…", "Filtrer…", "تصفية…"))} aria-label={t(L("Filter markets", "Filtrer les marchés", "تصفية الأسواق"))} className="ms-auto h-9 w-full rounded-full border border-line bg-surface-2/60 px-4 text-sm outline-none focus:border-gold sm:w-56" />
      </div>
      <motion.div layout className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {shown.map((m) => (
            <motion.div key={m.slug} layout initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.25 }}>
              <div className="card card-hover group relative h-full">
                <Link href={`/markets/${m.slug}`} className="block p-5" aria-label={`${m.symbol} ${m.name}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-display text-2xl font-semibold tracking-wide">{m.symbol}</div>
                      <div className="text-sm text-muted">{m.name}</div>
                    </div>
                    <Badge>{m.categoryLabel}</Badge>
                  </div>
                  <div className="mt-5 flex items-end justify-between">
                    {m.price ? (
                      <div><div className="num text-xl font-semibold">{m.price}</div>{m.changePct !== null && <div className={cn("num text-xs", m.changePct >= 0 ? "text-up" : "text-down")}>{m.changePct >= 0 ? "▲" : "▼"} {Math.abs(m.changePct).toFixed(2)}%</div>}</div>
                    ) : (
                      <div className="text-xs text-faint">{t(ui.noPrice)}</div>
                    )}
                    {m.bias ? <Badge tone={biasTone[m.bias]}>{t(biasLabel[m.bias])}</Badge> : <Badge>{t(L("Outlook pending", "Perspective à venir", "النظرة قيد الإعداد"))}</Badge>}
                  </div>
                  <ul className="mt-4 space-y-1.5 border-t border-line pt-4 text-xs text-muted">
                    {m.drivers.slice(0, 2).map((d) => <li key={d} className="flex items-center gap-2"><span className="size-1 rounded-full bg-gold" />{d}</li>)}
                  </ul>
                </Link>
                {loggedIn && (
                  <button aria-pressed={watch.has(m.slug)} aria-label={t(watch.has(m.slug) ? ui.watched : ui.watch)}
                    onClick={() => { setWatch((s) => { const n = new Set(s); if (n.has(m.slug)) n.delete(m.slug); else n.add(m.slug); return n; }); start(() => { void toggleWatchAction(m.slug); }); }}
                    className="absolute end-3 top-12 grid size-8 place-items-center rounded-full text-faint transition hover:bg-gold-soft hover:text-gold">
                    <Star className={cn("size-4", watch.has(m.slug) && "fill-gold text-gold")} />
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
