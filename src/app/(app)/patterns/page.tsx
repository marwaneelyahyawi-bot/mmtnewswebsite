import type { Metadata } from "next";
import { LockedPage } from "@/components/gate";
import { GhostRows } from "@/components/ui/ghosts";
import { Badge, Card, PageHeader } from "@/components/ui/primitives";
import { Resolve } from "@/components/ui/Resolve";
import { getPatterns } from "@/data/providers/analysis";
import { L } from "@/i18n";
import { getT } from "@/i18n/server";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Historical pattern recognition" };

export default async function PatternsPage() {
  const { t, locale } = await getT();
  const v = await getViewer();
  const title = t(L("Historical pattern recognition", "Reconnaissance de schémas historiques", "التعرّف على الأنماط التاريخية"));
  const desc = t(L("Recurring macro patterns, the context they appeared in and how they resolved. Patterns inform, they never guarantee.", "Schémas macro récurrents, leur contexte et leur dénouement. Les schémas informent, ils ne garantissent jamais.", "أنماط كلية متكررة وسياقها وكيف انتهت. الأنماط تُفيد ولا تضمن."));
  if (!v.can("patterns")) return <LockedPage feature="patterns" title={title} desc={desc} ghost={<Card className="p-6"><GhostRows rows={4} /></Card>} />;
  const r = await getPatterns(locale);
  return (
    <>
      <PageHeader eyebrow="Premium" title={title} desc={desc} />
      <Resolve result={r} title={L("Pattern studies are being prepared", "Les études de schémas sont en préparation", "دراسات الأنماط قيد الإعداد")} ghost={<GhostRows rows={3} />}>
        {(d) => (
          <div className="grid gap-5 md:grid-cols-2">
            {d.items.map((p) => (
              <Card key={p.id} hover className="p-6">
                <div className="mb-2 flex flex-wrap gap-2">{p.studyPeriod && <Badge tone="gold">{p.studyPeriod}</Badge>}{p.sampleSize !== undefined && <Badge>n = {p.sampleSize}</Badge>}</div>
                <h2 className="font-display text-2xl font-semibold">{p.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">{p.description}</p>
                {p.context && <p className="mt-3 border-t border-line pt-3 text-sm leading-relaxed">{p.context}</p>}
              </Card>
            ))}
          </div>
        )}
      </Resolve>
    </>
  );
}
