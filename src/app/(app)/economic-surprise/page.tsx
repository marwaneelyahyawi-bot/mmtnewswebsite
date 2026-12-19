import type { Metadata } from "next";
import { LockedPage } from "@/components/gate";
import { Gauge } from "@/components/motion";
import { GhostGauge } from "@/components/ui/ghosts";
import { Card, PageHeader } from "@/components/ui/primitives";
import { Resolve } from "@/components/ui/Resolve";
import { COUNTRIES } from "@/config/markets";
import { surpriseIndex } from "@/data/derive";
import { getCalendar } from "@/data/providers/calendar";
import { settle } from "@/data/types";
import { L } from "@/i18n";
import { getT } from "@/i18n/server";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Economic surprise" };

export default async function SurprisePage() {
  const { t } = await getT();
  const v = await getViewer();
  const title = t(L("Economic surprise index", "Indice de surprise économique", "مؤشر المفاجآت الاقتصادية"));
  const desc = t(L("Are data beating or missing expectations? A positive reading means releases have mostly come in above forecast over the last 30 days.", "Les données dépassent-elles ou déçoivent-elles les attentes ? Une valeur positive signifie que les publications ont surtout dépassé les prévisions sur 30 jours.", "هل تتجاوز البيانات التوقعات أم تخيّبها؟ القراءة الموجبة تعني أن الإصدارات جاءت غالبًا أعلى من المتوقع خلال 30 يومًا."));
  if (!v.can("surprise")) return <LockedPage feature="surprise" title={title} desc={desc} ghost={<div className="grid gap-4 sm:grid-cols-3">{[0, 1, 2].map((i) => <Card key={i} className="p-6"><GhostGauge /></Card>)}</div>} />;
  const now = Date.now();
  const cal = await getCalendar({ from: new Date(now - 30 * 86400_000), to: new Date(now) });
  const idx = cal.status === "ok" ? await settle(async () => { const x = surpriseIndex(cal.data); return Object.keys(x).length ? x : null; }) : cal;
  return (
    <>
      <PageHeader eyebrow="Pro" title={title} desc={desc} />
      <Resolve result={idx} title={L("Not enough releases yet", "Pas encore assez de publications", "لا توجد إصدارات كافية بعد")} desc={L("The index needs at least three released data points per country with a forecast. It is calculated automatically from the economic calendar.", "L'indice nécessite au moins trois publications avec prévision par pays. Il est calculé automatiquement à partir du calendrier économique.", "يحتاج المؤشر إلى ثلاث نقاط بيانات صادرة على الأقل لكل دولة مع توقع. ويُحسب تلقائيًا من التقويم الاقتصادي.")} ghost={<GhostGauge />}>
        {(d) => (
          <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Object.entries(d).sort((a, b) => b[1].score - a[1].score).map(([c, s]) => (
                <Card key={c} hover className="p-6 text-center">
                  <h2 className="font-display text-2xl font-semibold">{COUNTRIES[c] ? t(COUNTRIES[c]) : c}</h2>
                  <Gauge value={s.score} leftLabel={t(L("Missing", "Déçoit", "يخيّب"))} rightLabel={t(L("Beating", "Dépasse", "يتجاوز"))} centerLabel={`${s.score > 0 ? "+" : ""}${s.score}`} />
                  <p className="mt-2 text-xs text-faint">{s.n} {t(L("releases", "publications", "إصدار"))}</p>
                </Card>
              ))}
            </div>
            <p className="mt-6 text-xs leading-relaxed text-faint">{t(L("Method: for each release, surprise = Actual − Forecast, scaled by the typical size of that release's surprises; the country score is the average, compressed to −100…+100.", "Méthode : pour chaque publication, surprise = Réel − Prévision, normalisée par l'ampleur habituelle des surprises ; le score du pays est la moyenne, ramenée à −100…+100.", "الطريقة: لكل إصدار، المفاجأة = الفعلي − المتوقع، مقيسة بحجم مفاجآت ذلك الإصدار المعتاد؛ ودرجة الدولة هي المتوسط مضغوطًا إلى −100…+100."))}</p>
          </>
        )}
      </Resolve>
    </>
  );
}
