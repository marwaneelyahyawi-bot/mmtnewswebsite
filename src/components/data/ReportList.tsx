import { Badge } from "@/components/ui/primitives";
import { fmtDate, type Locale } from "@/i18n";
import { L, tx } from "@/i18n";
import { ui } from "@/i18n/ui";
import type { z } from "zod";
import type { reportSchema } from "@/data/content-schemas";

type Report = z.infer<typeof reportSchema>;

export function ReportList({ items, locale }: { items: { key: string; data: Report }[]; locale: Locale }) {
  return (
    <div className="space-y-3">
      {items.map(({ key, data }, i) => (
        <details key={key} open={i === 0} className="card group open:border-gold/40">
          <summary className="flex cursor-pointer list-none items-start justify-between gap-4 p-5">
            <div><div className="mb-1 flex items-center gap-2 text-xs text-faint"><Badge tone="gold">{key}</Badge><span>{fmtDate(data.publishedAt, locale, { day: "numeric", month: "long", year: "numeric" })}</span></div>
              <h2 className="font-display text-2xl font-semibold">{data.title}</h2>{data.summary && <p className="mt-1 text-sm text-muted">{data.summary}</p>}</div>
            <span className="mt-2 text-gold transition group-open:rotate-45" aria-hidden>+</span>
          </summary>
          <div className="space-y-5 border-t border-line p-5">
            {data.sections.map((s) => <section key={s.heading}><h3 className="mb-1 font-display text-xl font-semibold text-gold">{s.heading}</h3><p className="whitespace-pre-line leading-relaxed text-fg/90">{s.body}</p></section>)}
            {data.sources && data.sources.length > 0 && <p className="border-t border-line pt-4 text-xs text-faint">{tx(ui.sources, locale)}: {data.sources.join(" · ")}</p>}
            <p className="text-xs text-faint">{tx(L("Educational analysis, not investment advice.", "Analyse éducative, pas un conseil en investissement.", "تحليل تعليمي وليس نصيحة استثمارية."), locale)}</p>
          </div>
        </details>
      ))}
    </div>
  );
}
