import type { Metadata } from "next";
import { LockedPage } from "@/components/gate";
import { Countdown, Gauge } from "@/components/motion";
import { GhostGauge } from "@/components/ui/ghosts";
import { Badge, Card, ErrorState, PageHeader } from "@/components/ui/primitives";
import { CB_LIST } from "@/config/markets";
import { getCentralBanks } from "@/data/providers/analysis";
import { L, fmtDate, fmtNum } from "@/i18n";
import { getT } from "@/i18n/server";
import { ui } from "@/i18n/ui";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Central banks" };
const VAL = { hawkish: 60, neutral: 0, dovish: -60 } as const;

export default async function CentralBanksPage() {
  const { t, locale } = await getT();
  const v = await getViewer();
  const title = t(L("Central banks", "Banques centrales", "البنوك المركزية"));
  const desc = t(L("Policy rates, stance and what each bank is watching. The single most important driver of currencies.", "Taux directeurs, orientation et ce que chaque banque surveille. Le moteur le plus important des devises.", "أسعار الفائدة والتوجه وما يراقبه كل بنك. أهم محرك للعملات."));
  if (!v.can("central_banks")) return <LockedPage feature="central_banks" title={title} desc={desc} ghost={<div className="grid gap-4 sm:grid-cols-3">{[0, 1, 2].map((i) => <Card key={i} className="p-6"><GhostGauge /></Card>)}</div>} />;
  const r = await getCentralBanks(locale);
  if (r.status === "error") return <><PageHeader eyebrow="Pro" title={title} desc={desc} /><ErrorState title={t(ui.errorTitle)} desc={t(ui.errorDesc)} /></>;
  const data = r.status === "ok" ? r.data : null;
  return (
    <>
      <PageHeader eyebrow="Pro" title={title} desc={desc} />
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {CB_LIST.map((cb) => {
          const b = data?.banks.find((x) => x.id === cb.id);
          return (
            <Card key={cb.id} hover className="flex flex-col p-6">
              <div className="flex items-start justify-between">
                <div><Badge tone="gold">{cb.currency}</Badge><h2 className="mt-2 font-display text-2xl font-semibold">{t(cb.name)}</h2></div>
                {b && <div className="text-end"><div className="text-[11px] text-faint">{t(L("Policy rate", "Taux directeur", "سعر الفائدة"))}</div><div className="num font-display text-3xl font-semibold">{fmtNum(b.policyRate, locale, { minimumFractionDigits: 2 })}%</div></div>}
              </div>
              {b ? (
                <>
                  <div className="my-3"><Gauge value={VAL[b.stance]} leftLabel={t(ui.dovish)} rightLabel={t(ui.hawkish)} centerLabel={t(b.stance === "hawkish" ? ui.hawkish : b.stance === "dovish" ? ui.dovish : ui.neutral)} size={200} /></div>
                  <dl className="mt-auto grid grid-cols-2 gap-3 border-t border-line pt-4 text-sm">
                    <div><dt className="text-[11px] text-faint">{t(L("Last change", "Dernier changement", "آخر تغيير"))}</dt><dd className="num">{b.lastChange ? `${b.lastChange.bps > 0 ? "+" : ""}${b.lastChange.bps} bp · ${fmtDate(b.lastChange.date, locale, { month: "short", year: "numeric" })}` : "—"}</dd></div>
                    <div><dt className="text-[11px] text-faint">{t(L("Next meeting", "Prochaine réunion", "الاجتماع القادم"))}</dt><dd>{b.nextMeeting ? <><span className="num">{fmtDate(b.nextMeeting, locale, { day: "numeric", month: "short" })}</span><div className="mt-1"><Countdown to={b.nextMeeting} doneLabel={t(L("Held", "Tenue", "عُقد"))} size="sm" /></div></> : "—"}</dd></div>
                  </dl>
                  {b.analysis && <p className="mt-4 text-sm leading-relaxed text-muted">{b.analysis}</p>}
                </>
              ) : (
                <div className="my-4 grid flex-1 place-items-center rounded-xl bg-surface-2/40 p-6 text-center"><GhostGauge /><p className="text-sm text-muted">{t(L("The latest reading for this bank hasn't been published yet.", "La dernière lecture de cette banque n'a pas encore été publiée.", "لم تُنشر بعد آخر قراءة لهذا البنك."))}</p></div>
              )}
            </Card>
          );
        })}
      </div>
    </>
  );
}
