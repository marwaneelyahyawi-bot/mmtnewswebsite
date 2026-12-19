import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BiasMeter, EventsTable, ImpactMeter, biasLabel, biasTone } from "@/components/data";
import { LockedSection } from "@/components/gate";
import { Countdown, Gauge, Reveal } from "@/components/motion";
import { GhostGrid, GhostLine } from "@/components/ui/ghosts";
import { Badge, ButtonLink, Card, EmptyState, SectionTitle } from "@/components/ui/primitives";
import { Resolve } from "@/components/ui/Resolve";
import { ArrowUpRight, Sparkles } from "@/components/ui/icons";
import { CATEGORIES, CENTRAL_BANKS, DRIVERS, MARKETS, getMarket } from "@/config/markets";
import { getIndicator } from "@/config/indicators";
import { getCentralBanks, getMarketAnalysis, getSentiment } from "@/data/providers/analysis";
import { getQuotes } from "@/data/providers/prices";
import { marketEvents } from "@/data/market-data";
import { L, fmtDate, fmtNum, fmtTime } from "@/i18n";
import { getT } from "@/i18n/server";
import { ui } from "@/i18n/ui";
import type { Result } from "@/data/types";
import { getViewer } from "@/lib/viewer";
import { dayBounds } from "@/lib/utils";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const m = getMarket((await params).slug);
  return { title: m ? `${m.symbol} fundamentals` : "Market" };
}

export default async function MarketDetail({ params }: { params: Promise<{ slug: string }> }) {
  const m = getMarket((await params).slug);
  if (!m) notFound();
  const { t, locale } = await getT();
  const v = await getViewer();
  const now = new Date();
  const [quotes, analysis, banks, recent, upcoming, sentiment] = await Promise.all([
    getQuotes([m.slug]),
    getMarketAnalysis(m.slug, locale),
    getCentralBanks(locale),
    marketEvents(m, { from: new Date(now.getTime() - 30 * 86400_000), to: now }),
    marketEvents(m, { from: now, to: v.can("calendar_full") ? new Date(now.getTime() + 7 * 86400_000) : dayBounds().to }),
    v.can("sentiment") ? getSentiment() : Promise.resolve({ status: "empty" } as const),
  ]);
  const quote = quotes.status === "ok" ? quotes.data[m.slug] : undefined;
  const a = analysis.status === "ok" ? analysis.data : null;
  const latest = recent.status === "ok" ? recent.data.filter((e) => e.actual).sort((x, y) => y.at.localeCompare(x.at)).slice(0, 8) : [];
  const next = upcoming.status === "ok" ? upcoming.data.filter((e) => new Date(e.at) > now).slice(0, 8) : [];
  const sentItem = sentiment.status === "ok" ? sentiment.data.items.find((i) => i.marketSlug === m.slug) : undefined;
  const sentResult: Result<{ score: number; note?: string }> = sentItem ? { status: "ok", data: sentItem } : sentiment.status === "error" ? sentiment : { status: "empty" };
  const cbs = m.centralBanks.map((id) => CENTRAL_BANKS[id]);
  const stanceVal = { hawkish: 60, neutral: 0, dovish: -60 } as const;

  return (
    <>
      <nav className="mb-5 text-sm text-faint" aria-label="Breadcrumb"><Link href="/markets" className="hover:text-gold">{t(L("Markets", "Marchés", "الأسواق"))}</Link> <span aria-hidden>/</span> {m.symbol}</nav>
      <header className="mb-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="mb-3 flex items-center gap-2"><Badge tone="gold">{t(CATEGORIES[m.category])}</Badge>{a && <Badge tone={biasTone(a.bias)}>{t(biasLabel(a.bias))}</Badge>}</div>
          <h1 className="font-display text-5xl font-semibold tracking-wide sm:text-6xl">{m.symbol}</h1>
          <p className="mt-1 text-lg text-muted">{t(m.name)}</p>
        </div>
        <Card className="min-w-64 p-5">
          {quote ? (
            <>
              <div className="num font-display text-4xl font-semibold">{fmtNum(quote.price, locale, { maximumFractionDigits: 4 })}</div>
              <div className={`num mt-1 text-sm ${quote.changePct >= 0 ? "text-up" : "text-down"}`}>{quote.changePct >= 0 ? "▲" : "▼"} {fmtNum(Math.abs(quote.changePct), locale, { maximumFractionDigits: 2 })}%</div>
              <div className="mt-1 text-[11px] text-faint">{t(ui.updated)} {fmtTime(quote.ts, locale)}</div>
            </>
          ) : (
            <div><div className="text-sm font-medium">{t(ui.noPrice)}</div><div className="mt-1 text-xs text-muted">{t(L("The fundamentals below do not depend on the price feed.", "Les fondamentaux ci-dessous ne dépendent pas du flux de cours.", "الأساسيات أدناه لا تعتمد على بث الأسعار."))}</div></div>
          )}
        </Card>
      </header>

      <Reveal>
        <SectionTitle title={t(L("Overview", "Vue d'ensemble", "نظرة عامة"))} />
        <Card className="p-6 text-[15px] leading-relaxed text-fg/90">{t(m.overview)}</Card>
      </Reveal>

      <Reveal>
        <SectionTitle title={t(L("Key drivers", "Moteurs principaux", "المحركات الرئيسية"))} desc={t(L("What moves this market, and the mechanism behind it.", "Ce qui fait bouger ce marché, et le mécanisme sous-jacent.", "ما الذي يحرّك هذا السوق والآلية وراء ذلك."))} />
        <div className="grid gap-4 md:grid-cols-3">
          {m.drivers.map(([id, why], i) => (
            <Card key={id} hover className="flex flex-col p-5">
              <span className="mb-3 grid size-8 place-items-center rounded-full bg-gold-soft text-sm font-semibold text-gold">{i + 1}</span>
              <h3 className="font-display text-xl font-semibold">{t(DRIVERS[id].title)}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{t(why)}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {DRIVERS[id].indicators.map((x) => getIndicator(x) && <Link key={x} href={`/indicators/${x}`} className="rounded-full border border-line px-2.5 py-0.5 text-[11px] text-muted transition hover:border-gold hover:text-gold">{getIndicator(x)!.short}</Link>)}
              </div>
            </Card>
          ))}
        </div>
      </Reveal>

      <Reveal>
        <SectionTitle title={t(L("Central bank stance", "Position des banques centrales", "موقف البنوك المركزية"))} />
        <div className="grid gap-4 md:grid-cols-2">
          {cbs.map((cb) => {
            const b = banks.status === "ok" ? banks.data.banks.find((x) => x.id === cb.id) : undefined;
            return (
              <Card key={cb.id} className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div><div className="text-xs uppercase tracking-wider text-faint">{cb.short}</div><h3 className="font-display text-xl font-semibold">{t(cb.name)}</h3></div>
                  {b && <div className="text-end"><div className="text-[11px] text-faint">{t(L("Policy rate", "Taux directeur", "سعر الفائدة"))}</div><div className="num font-display text-2xl font-semibold">{fmtNum(b.policyRate, locale, { minimumFractionDigits: 2 })}%</div></div>}
                </div>
                {b ? (
                  <>
                    <div className="mt-2"><Gauge value={stanceVal[b.stance]} min={-100} max={100} leftLabel={t(ui.dovish)} rightLabel={t(ui.hawkish)} centerLabel={t(b.stance === "hawkish" ? ui.hawkish : b.stance === "dovish" ? ui.dovish : ui.neutral)} size={190} /></div>
                    {b.analysis && (v.can("central_banks") ? <p className="mt-3 text-sm leading-relaxed text-muted">{b.analysis}</p> : <p className="mt-3 text-xs text-faint">{t(L("Full central bank analysis is part of Pro.", "L'analyse complète des banques centrales fait partie de Pro.", "تحليل البنك المركزي الكامل ضمن باقة برو."))} <Link href="/pricing" className="text-gold underline">{t(ui.seePlans)}</Link></p>)}
                  </>
                ) : (
                  <p className="mt-4 rounded-xl bg-surface-2/60 p-4 text-sm text-muted">{t(L("The latest stance for this bank hasn't been published yet.", "La dernière position de cette banque n'a pas encore été publiée.", "لم يُنشر بعد آخر موقف لهذا البنك."))}</p>
                )}
              </Card>
            );
          })}
        </div>
      </Reveal>

      <Reveal>
        <SectionTitle title={t(L("Latest data", "Dernières données", "آخر البيانات"))} desc={t(L("Actual vs Forecast vs Previous for the releases this market watches.", "Réel vs Prévision vs Précédent pour les publications suivies par ce marché.", "الفعلي مقابل المتوقع والسابق للإصدارات التي يراقبها هذا السوق."))} />
        <Resolve result={latest.length ? { status: "ok", data: latest } : recent.status === "error" ? recent : { status: "empty" }} title={L("No recent releases", "Aucune publication récente", "لا توجد إصدارات حديثة")} desc={L("Recent results for this market will appear here as soon as they are published.", "Les résultats récents de ce marché apparaîtront ici dès leur publication.", "ستظهر هنا النتائج الأخيرة لهذا السوق فور نشرها.")} ghost={<GhostLine />}>
          {(rows) => <EventsTable events={rows} locale={locale} showDate />}
        </Resolve>
      </Reveal>

      <Reveal>
        <SectionTitle title={t(L("Upcoming catalysts", "Catalyseurs à venir", "المحفزات القادمة"))} action={next[0] && <div className="flex items-center gap-2 text-xs text-muted"><span>{t(L("Next release in", "Prochaine publication dans", "الإصدار القادم خلال"))}</span><Countdown to={next[0].at} doneLabel={t(L("Released", "Publié", "صدر"))} size="sm" /></div>} />
        <Resolve result={next.length ? { status: "ok", data: next } : upcoming.status === "error" ? upcoming : { status: "empty" }} title={L("No scheduled catalysts", "Aucun catalyseur programmé", "لا توجد محفزات مجدولة")} desc={L("Upcoming releases and central bank meetings that matter to this market will be listed here.", "Les prochaines publications et réunions de banques centrales importantes pour ce marché seront listées ici.", "ستُدرج هنا الإصدارات القادمة واجتماعات البنوك المركزية المهمة لهذا السوق.")} ghost={<GhostLine />}>
          {(rows) => (
            <div className="space-y-2.5">
              {rows.map((e) => (
                <Card key={e.id} className="flex items-center gap-4 p-4">
                  <div className="num w-24 shrink-0 text-sm text-muted">{fmtDate(e.at, locale, { weekday: "short", day: "numeric", month: "short" })}<div className="text-base font-semibold text-fg">{fmtTime(e.at, locale)}</div></div>
                  <div className="min-w-0 flex-1"><Badge className="me-2">{e.country}</Badge><span className="font-medium">{e.title}</span><div className="mt-1 text-xs text-faint">{t(ui.forecast)} <span className="num">{e.forecast ?? "—"}</span> · {t(ui.previous)} <span className="num">{e.previous ?? "—"}</span></div></div>
                  <ImpactMeter level={e.importance} locale={locale} />
                </Card>
              ))}
              {!v.can("calendar_full") && <p className="text-xs text-faint">{t(L("Free shows today's catalysts. Pro shows the next 7 days.", "Gratuit affiche les catalyseurs du jour. Pro affiche les 7 prochains jours.", "المجاني يعرض محفزات اليوم، وبرو يعرض الأيام السبعة القادمة."))}</p>}
            </div>
          )}
        </Resolve>
      </Reveal>

      <Reveal>
        <SectionTitle title={t(L("Fundamental outlook", "Perspective fondamentale", "النظرة الأساسية"))} desc={t(L("What the fundamentals currently lean toward and why. A learning framework, not a trade call.", "Vers quoi penchent aujourd'hui les fondamentaux et pourquoi. Un cadre d'apprentissage, pas un appel de trading.", "إلى أين تميل الأساسيات حاليًا ولماذا. إطار للتعلّم وليس نداء تداول."))} />
        {a ? (
          <Card className="p-6 sm:p-8">
            <div className="grid gap-8 md:grid-cols-[280px_1fr]">
              <div><Badge tone={biasTone(a.bias)} className="mb-4">{t(biasLabel(a.bias))}</Badge><BiasMeter bias={a.bias} locale={locale} /><p className="mt-4 text-[11px] text-faint">{t(ui.updated)} {fmtDate(a.updatedAt, locale, { day: "numeric", month: "short", year: "numeric" })}</p></div>
              <div><h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-gold">{t(L("The reasoning", "Le raisonnement", "المنطق"))}</h3><p className="whitespace-pre-line leading-relaxed text-fg/90">{a.reasoning}</p>
                <p className="mt-4 rounded-xl bg-surface-2/60 p-3 text-xs text-muted">{t(L("A bias describes which way the fundamentals lean today. It can change quickly and is not a prediction or a recommendation.", "Un biais décrit vers où penchent les fondamentaux aujourd'hui. Il peut changer vite et n'est ni une prédiction ni une recommandation.", "الميل يصف اتجاه الأساسيات اليوم. قد يتغير بسرعة وليس تنبؤًا ولا توصية."))}</p></div>
            </div>
          </Card>
        ) : <EmptyState title={t(L("Outlook in preparation", "Perspective en préparation", "النظرة قيد الإعداد"))} desc={t(L("The fundamental outlook for this market will appear here once our analysis is published.", "La perspective fondamentale de ce marché apparaîtra ici dès la publication de notre analyse.", "ستظهر النظرة الأساسية لهذا السوق هنا فور نشر تحليلنا."))} ghost={<BiasMeter bias="neutral" locale={locale} />} />}
      </Reveal>

      <Reveal>
        <SectionTitle title={t(L("AI summary", "Résumé IA", "ملخص الذكاء الاصطناعي"))} />
        <Card className="bg-grain relative p-6">
          <div className="mb-3 flex items-center gap-2 text-gold"><Sparkles className="size-4" aria-hidden /><span className="text-xs font-semibold uppercase tracking-wider">{t(L("How it all connects", "Comment tout s'articule", "كيف يرتبط كل شيء"))}</span></div>
          {a ? <p className="whitespace-pre-line leading-relaxed">{a.summary}</p> : <p className="text-sm text-muted">{t(L("The written summary will appear here when the analysis is published. Meanwhile, you can ask the assistant to explain this market.", "Le résumé rédigé apparaîtra ici dès la publication de l'analyse. En attendant, demandez à l'assistant d'expliquer ce marché.", "سيظهر الملخص المكتوب هنا عند نشر التحليل. وفي الأثناء يمكنك أن تطلب من المساعد شرح هذا السوق."))}</p>}
          <div className="mt-5"><ButtonLink href={`/assistant?q=${encodeURIComponent(`${m.symbol}: ${t(L("what do the fundamentals say and why?", "que disent les fondamentaux et pourquoi ?", "ماذا تقول الأساسيات ولماذا؟"))}`)}`} variant="outline" size="sm" arrow>{t(L("Ask the assistant about", "Demander à l'assistant sur", "اسأل المساعد عن"))} {m.symbol}</ButtonLink></div>
        </Card>
      </Reveal>

      <Reveal>
        <SectionTitle title={t(L("Market sentiment", "Sentiment de marché", "معنويات السوق"))} />
        {v.can("sentiment") ? (
          <Resolve result={sentResult} title={L("No sentiment reading yet", "Pas encore de lecture du sentiment", "لا توجد قراءة للمعنويات بعد")} ghost={<GhostLine />}>
            {(s) => <Card className="p-6"><Gauge value={s.score} leftLabel={t(ui.bearish)} rightLabel={t(ui.bullish)} centerLabel={`${s.score > 0 ? "+" : ""}${s.score}`} />{s.note && <p className="mt-3 text-center text-sm text-muted">{s.note}</p>}</Card>}
          </Resolve>
        ) : <LockedSection feature="sentiment" title={t(L("Market sentiment", "Sentiment de marché", "معنويات السوق"))} ghost={<GhostLine />} />}
      </Reveal>

      <Reveal>
        <SectionTitle title={t(L("Cross-market analysis", "Analyse inter-marchés", "التحليل بين الأسواق"))} />
        {v.can("correlation") ? (
          <div className="grid gap-4 sm:grid-cols-3">
            {[["/correlation", L("Correlation matrix", "Matrice de corrélation", "مصفوفة الارتباط")], ["/simulator", L("Scenario simulator", "Simulateur de scénarios", "محاكي السيناريوهات")], ["/reaction", L("Reaction prediction", "Prévision de réaction", "توقع ردّ الفعل")]].map(([h, l]) => (
              <Link key={h as string} href={`${h as string}?market=${m.slug}`} className="card card-hover flex items-center justify-between p-5"><span className="font-medium">{t(l as never)}</span><ArrowUpRight className="size-4 text-gold rtl:-scale-x-100" /></Link>
            ))}
          </div>
        ) : <LockedSection feature="correlation" title={t(L("Correlation, scenarios and reaction analysis", "Corrélations, scénarios et analyse de réaction", "الارتباط والسيناريوهات وتحليل ردّ الفعل"))} ghost={<GhostGrid n={5} />} />}
      </Reveal>

      <Reveal>
        <SectionTitle title={t(L("Related markets", "Marchés liés", "أسواق ذات صلة"))} />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {m.related.map((s) => MARKETS.find((x) => x.slug === s)).filter(Boolean).map((r) => (
            <Link key={r!.slug} href={`/markets/${r!.slug}`} className="card card-hover p-4"><div className="font-display text-xl font-semibold">{r!.symbol}</div><div className="text-xs text-muted">{t(r!.name)}</div></Link>
          ))}
        </div>
      </Reveal>
    </>
  );
}
