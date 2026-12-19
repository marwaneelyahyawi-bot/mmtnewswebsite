import type { Metadata } from "next";
import { LockedPage } from "@/components/gate";
import { GhostGrid } from "@/components/ui/ghosts";
import { Card, PageHeader } from "@/components/ui/primitives";
import { Resolve } from "@/components/ui/Resolve";
import { getCorrelation } from "@/data/providers/analysis";
import { L, fmtDate } from "@/i18n";
import { getT } from "@/i18n/server";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Correlation matrix" };

export default async function CorrelationPage() {
  const { t, locale } = await getT();
  const v = await getViewer();
  const title = t(L("Multi-asset correlation", "Corrélation multi-actifs", "الارتباط بين الأصول"));
  const desc = t(L("How markets have moved relative to each other. +1 means they moved together, −1 in opposite directions, 0 no clear link.", "Comment les marchés ont évolué les uns par rapport aux autres. +1 : ensemble, −1 : en sens opposé, 0 : aucun lien net.", "كيف تحركت الأسواق مقارنةً ببعضها. +1 تحركت معًا، −1 باتجاهين متعاكسين، 0 لا علاقة واضحة."));
  if (!v.can("correlation")) return <LockedPage feature="correlation" title={title} desc={desc} ghost={<Card className="p-6"><GhostGrid n={7} /></Card>} />;
  const r = await getCorrelation();
  return (
    <>
      <PageHeader eyebrow="Premium" title={title} desc={desc} />
      <Resolve result={r} title={L("The matrix is being computed", "La matrice est en cours de calcul", "المصفوفة قيد الحساب")} ghost={<GhostGrid n={6} />}>
        {(d) => (
          <>
            <Card className="overflow-x-auto p-4">
              <table className="mx-auto border-separate border-spacing-1 text-xs">
                <thead><tr><th />{d.assets.map((a) => <th key={a} className="p-2 font-medium text-muted">{a}</th>)}</tr></thead>
                <tbody>{d.matrix.map((row, i) => (
                  <tr key={i}><th className="pe-3 text-end font-medium text-muted">{d.assets[i]}</th>
                    {row.map((c, j) => { const k = Math.round(Math.abs(c) * 70); return <td key={j} title={`${d.assets[i]} / ${d.assets[j]}: ${c.toFixed(2)}`} className="num size-14 rounded-lg text-center font-semibold" style={{ background: `color-mix(in srgb, var(${c >= 0 ? "--up" : "--down"}) ${k}%, var(--surface-2))` }}>{c.toFixed(2)}</td>; })}</tr>))}</tbody>
              </table>
            </Card>
            <p className="mt-3 text-xs text-faint">{t(L("Window", "Fenêtre", "النافذة"))}: {d.window} · {t(L("Updated", "Mis à jour", "آخر تحديث"))} {fmtDate(d.updatedAt, locale, { day: "numeric", month: "short", year: "numeric" })}. {t(L("Correlations change over time and do not imply causation.", "Les corrélations évoluent et n'impliquent pas de causalité.", "الارتباطات تتغير مع الزمن ولا تعني السببية."))}</p>
          </>
        )}
      </Resolve>
    </>
  );
}
