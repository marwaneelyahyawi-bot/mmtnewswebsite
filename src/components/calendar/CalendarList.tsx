"use client";
import { useMemo, useState } from "react";
import { EventsTable } from "@/components/data";
import { EmptyState } from "@/components/ui/primitives";
import { fmtDate, L } from "@/i18n";
import { useT } from "@/i18n/client";
import { ui } from "@/i18n/ui";
import type { CalendarEvent } from "@/data/types";
import { cn } from "@/lib/utils";

export function CalendarList({ events }: { events: CalendarEvent[] }) {
  const { t, locale } = useT();
  const [minImp, setMinImp] = useState<1 | 2 | 3>(1);
  const [country, setCountry] = useState("all");
  const countries = useMemo(() => [...new Set(events.map((e) => e.country))].sort(), [events]);
  const filtered = useMemo(() => events.filter((e) => e.importance >= minImp && (country === "all" || e.country === country)), [events, minImp, country]);
  const groups = useMemo(() => {
    const m = new Map<string, CalendarEvent[]>();
    for (const e of filtered) { const k = fmtDate(e.at, "en", { year: "numeric", month: "2-digit", day: "2-digit" }); (m.get(k) ?? m.set(k, []).get(k)!).push(e); }
    return [...m.values()];
  }, [filtered]);
  const chip = (active: boolean) => cn("rounded-full border px-3.5 py-1.5 text-sm transition", active ? "border-gold bg-gold text-on-gold font-medium" : "border-line text-muted hover:border-gold/50 hover:text-fg");
  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-2">
        {([[1, ui.all], [2, L("Medium+", "Moyen+", "متوسط+")], [3, ui.impactHigh]] as const).map(([n, lab]) => <button key={n} className={chip(minImp === n)} aria-pressed={minImp === n} onClick={() => setMinImp(n)}>{t(lab)}</button>)}
        <span className="mx-1 hidden h-5 w-px bg-line sm:block" />
        {["all", ...countries].map((c) => <button key={c} className={chip(country === c)} aria-pressed={country === c} onClick={() => setCountry(c)}>{c === "all" ? t(ui.all) : c}</button>)}
      </div>
      {groups.length === 0 ? (
        <EmptyState title={t(L("No releases match these filters", "Aucune publication pour ces filtres", "لا توجد إصدارات مطابقة للمرشحات"))} desc={t(L("Try a lower importance level or another country.", "Essayez un niveau d'importance plus bas ou un autre pays.", "جرّب مستوى أهمية أقل أو دولة أخرى."))} />
      ) : (
        <div className="space-y-8">
          {groups.map((g) => (
            <section key={g[0].id}>
              <h3 className="mb-3 font-display text-xl font-semibold">{fmtDate(g[0].at, locale, { weekday: "long", day: "numeric", month: "long" })}</h3>
              <EventsTable events={g} locale={locale} />
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
