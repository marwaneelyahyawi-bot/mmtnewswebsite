import type { Metadata } from "next";
import { LockedPage, LockedSection } from "@/components/gate";
import { LineChart } from "@/components/data/LineChart";
import { GhostBars, GhostLine } from "@/components/ui/ghosts";
import { Badge, Card, PageHeader, SectionTitle } from "@/components/ui/primitives";
import { Resolve } from "@/components/ui/Resolve";
import { CENTRAL_BANKS } from "@/config/markets";
import { getRateExpectations } from "@/data/providers/analysis";
import { L, fmtDate, fmtNum } from "@/i18n";
import { getT } from "@/i18n/server";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Interest-rate expectations" };

export default async function RateExpectationsPage() {
  const { t, locale } = await getT();
  const v = await getViewer();
  const title = t(L("Interest-rate expectations", "Anticipations de taux d'intérêt", "توقعات أسعار الفائدة"));
  const desc = t(L("What markets are pricing for the next central bank meetings: the chance of a cut, a hold or a hike.", "Ce que les marchés anticipent pour les prochaines réunions : probabilité d'une baisse, d'un statu quo ou d'une hausse.", "ما تسعّره الأسواق للاجتماعات القادمة: احتمال الخفض أو التثبيت أو الرفع."));
  if (!v.can("rate_expectations")) return <LockedPage feature="rate_expectations" title={title} desc={desc} ghost={<Card className="p-8"><GhostBars /></Card>} />;
  const r = await getRateExpectations();
  return (
    <>
      <PageHeader eyebrow="Pro" title={title} desc={desc} />
      <Resolve result={r} title={L("Expectations are being prepared", "Les anticipations sont en préparation", "التوقعات قيد الإعداد")} ghost={<GhostBars />}>
        {(d) => (
          <div className="space-y-8">
            {d.banks.map((b) => {
              const cb = CENTRAL_BANKS[b.id];
              return (
                <section key={b.id}>
                  <SectionTitle title={cb ? t(cb.name) : b.id} />
                  <Card className="overflow-x-auto">
                    <table className="w-full min-w-[560px] text-sm">
                      <thead><tr className="border-b border-line text-xs uppercase tracking-wider text-faint"><th className="p-3.5 text-start font-medium">{t(L("Meeting", "Réunion", "الاجتماع"))}</th><th className="p-3.5 text-start font-medium">{t(L("Market-implied outcome", "Issue anticipée", "النتيجة المسعّرة"))}</th><th className="p-3.5 text-end font-medium">{t(L("Implied rate", "Taux implicite", "الفائدة الضمنية"))}</th></tr></thead>
                      <tbody>{b.meetings.map((m) => (
                        <tr key={m.date} className="border-b border-line/60 last:border-0">
                          <td className="num whitespace-nowrap p-3.5">{fmtDate(m.date, locale, { day: "numeric", month: "short", year: "numeric" })}</td>
                          <td className="p-3.5"><div className="flex h-3 overflow-hidden rounded-full bg-surface-2" role="img" aria-label={`cut ${m.cut}% hold ${m.hold}% hike ${m.hike}%`}>
                            <span className="bg-down" style={{ width: `${m.cut}%` }} /><span className="bg-faint/60" style={{ width: `${m.hold}%` }} /><span className="bg-up" style={{ width: `${m.hike}%` }} /></div>
                            <div className="num mt-1.5 flex gap-4 text-[11px] text-muted"><span><i className="me-1 inline-block size-2 rounded-full bg-down" />{t(L("Cut", "Baisse", "خفض"))} {m.cut}%</span><span><i className="me-1 inline-block size-2 rounded-full bg-faint/60" />{t(L("Hold", "Maintien", "تثبيت"))} {m.hold}%</span><span><i className="me-1 inline-block size-2 rounded-full bg-up" />{t(L("Hike", "Hausse", "رفع"))} {m.hike}%</span></div></td>
                          <td className="num p-3.5 text-end">{m.impliedRate !== undefined ? `${fmtNum(m.impliedRate, locale, { minimumFractionDigits: 2 })}%` : "—"}</td>
                        </tr>))}</tbody>
                    </table>
                  </Card>
                  <div className="mt-3">
                    {v.can("cb_forecast") ? (
                      b.policyPath && b.policyPath.length > 1 ? <Card className="p-5"><div className="mb-2 flex items-center gap-2"><Badge tone="gold">Premium</Badge><span className="text-sm font-medium">{t(L("Expected policy path", "Trajectoire de politique attendue", "المسار المتوقع للسياسة"))}</span></div><LineChart points={b.policyPath.map((p) => ({ date: p.date.slice(0, 10), value: p.rate }))} unit="%" height={180} /></Card> : null
                    ) : <LockedSection feature="cb_forecast" title={t(L("Expected policy path", "Trajectoire de politique attendue", "المسار المتوقع للسياسة"))} ghost={<GhostLine />} />}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </Resolve>
    </>
  );
}
