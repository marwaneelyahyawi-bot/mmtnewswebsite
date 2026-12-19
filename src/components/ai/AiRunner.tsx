"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Markdown, splitSections } from "@/components/ui/Markdown";
import { Badge, ErrorState, btn } from "@/components/ui/primitives";
import { Sparkles } from "@/components/ui/icons";
import { L, type Tx } from "@/i18n";
import { useT } from "@/i18n/client";
import { ui } from "@/i18n/ui";
import { cn } from "@/lib/utils";

type Mode = "impact" | "simulate" | "reaction" | "briefing";
interface Props {
  mode: Mode;
  markets: { slug: string; symbol: string }[];
  indicators: { id: string; label: string }[];
  marketIndicators: Record<string, string[]>;
  defaultMarket?: string;
  quota?: { used: number; limit: number | null };
  cta: Tx;
}
const sel = "h-11 w-full rounded-xl border border-line bg-surface-2/60 px-3 text-sm outline-none focus:border-gold";
const SCEN_TONE = [{ tone: "up", ring: "border-up/40" }, { tone: "warn", ring: "border-warn/40" }, { tone: "down", ring: "border-down/40" }] as const;

export function AiRunner({ mode, markets, indicators, marketIndicators, defaultMarket, quota, cta }: Props) {
  const { t } = useT();
  const [market, setMarket] = useState(defaultMarket && markets.some((m) => m.slug === defaultMarket) ? defaultMarket : markets[0]?.slug);
  const allowed = marketIndicators[market ?? ""] ?? [];
  const opts = indicators.filter((i) => allowed.includes(i.id));
  const [indicator, setIndicator] = useState<string>("");
  const [direction, setDirection] = useState<"above" | "below" | "inline">("above");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [out, setOut] = useState<{ text: string; sources: { title: string; ref: string }[] } | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [used, setUsed] = useState(quota?.used ?? 0);
  const reached = quota?.limit != null && used >= quota.limit;
  const sections = useMemo(() => (out && mode === "simulate" ? splitSections(out.text) : []), [out, mode]);

  async function run() {
    setBusy(true); setErr(null); setOut(null);
    try {
      const res = await fetch("/api/ai/analyze", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ mode, marketSlug: mode === "briefing" ? undefined : market, indicatorId: indicator || opts[0]?.id, direction, text: text || undefined }) });
      const j = (await res.json()) as { text?: string; sources?: { title: string; ref: string }[]; error?: string };
      if (!res.ok || !j.text) { setErr(j.error ?? "server_error"); return; }
      setOut({ text: j.text, sources: j.sources ?? [] });
      if (quota?.limit != null) setUsed((u) => u + 1);
    } catch { setErr("network"); } finally { setBusy(false); }
  }

  const errCopy: Record<string, [Tx, Tx]> = {
    limit_reached: [L("Daily limit reached", "Limite quotidienne atteinte", "تم بلوغ الحد اليومي"), L("Your plan includes one analysis per day. Pro removes the limit.", "Votre offre inclut une analyse par jour. Pro supprime la limite.", "باقتك تشمل تحليلًا واحدًا يوميًا. برو يزيل الحد.")],
    ai_unavailable: [L("The AI engine can't be reached right now", "Le moteur IA est momentanément inaccessible", "تعذّر الوصول إلى محرك الذكاء الاصطناعي حاليًا"), L("This analysis needs the AI engine. Please try again in a few minutes. Your daily allowance was not used.", "Cette analyse nécessite le moteur IA. Réessayez dans quelques minutes. Votre quota du jour n'a pas été consommé.", "يحتاج هذا التحليل إلى محرك الذكاء الاصطناعي. حاول مجددًا بعد دقائق. لم يُحتسب من حصتك اليومية.")],
    no_watched_markets: [L("Pick the markets you follow first", "Choisissez d'abord les marchés que vous suivez", "اختر الأسواق التي تتابعها أولًا"), L("Your briefing is built around your watched markets. Star a few in the Markets page or in Preferences.", "Votre briefing se construit autour de vos marchés suivis. Ajoutez-en depuis la page Marchés ou les Préférences.", "تُبنى إحاطتك حول الأسواق المتابَعة. أضف بعضها من صفحة الأسواق أو التفضيلات.")],
    rate_limited: [L("Slow down a little", "Doucement", "تمهّل قليلًا"), L("Too many requests in a short time. Wait a minute and retry.", "Trop de requêtes en peu de temps. Attendez une minute et réessayez.", "طلبات كثيرة في وقت قصير. انتظر دقيقة وأعد المحاولة.")],
  };
  const [eh, ed] = errCopy[err ?? ""] ?? [ui.errorTitle, ui.errorDesc];

  return (
    <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
      <div className="card h-fit space-y-4 p-5">
        {mode !== "briefing" && (
          <div><label className="mb-1.5 block text-xs font-medium text-muted" htmlFor="m">{t(L("Market", "Marché", "السوق"))}</label>
            <select id="m" className={sel} value={market} onChange={(e) => { setMarket(e.target.value); setIndicator(""); }}>{markets.map((m) => <option key={m.slug} value={m.slug}>{m.symbol}</option>)}</select></div>
        )}
        {(mode === "impact" || mode === "reaction") && (
          <div><label className="mb-1.5 block text-xs font-medium text-muted" htmlFor="i">{t(L("Release", "Publication", "الإصدار"))}</label>
            <select id="i" className={sel} value={indicator || opts[0]?.id} onChange={(e) => setIndicator(e.target.value)}>{opts.map((i) => <option key={i.id} value={i.id}>{i.label}</option>)}</select></div>
        )}
        {mode === "reaction" && (
          <fieldset><legend className="mb-1.5 text-xs font-medium text-muted">{t(L("Compared with forecast, the release is…", "Par rapport à la prévision, la publication est…", "مقارنةً بالتوقع، يأتي الإصدار…"))}</legend>
            <div className="grid grid-cols-3 gap-1.5">{(["above", "inline", "below"] as const).map((d) => <button key={d} type="button" onClick={() => setDirection(d)} aria-pressed={direction === d} className={cn("rounded-lg border px-2 py-2 text-xs transition", direction === d ? "border-gold bg-gold-soft text-gold" : "border-line text-muted hover:border-gold/40")}>{t(d === "above" ? L("Above", "Au-dessus", "أعلى") : d === "below" ? L("Below", "En dessous", "أقل") : L("In line", "Conforme", "مطابق"))}</button>)}</div></fieldset>
        )}
        {mode === "simulate" && (
          <div><label className="mb-1.5 block text-xs font-medium text-muted" htmlFor="t">{t(L("Event or theme to simulate", "Événement ou thème à simuler", "الحدث أو الموضوع المراد محاكاته"))}</label>
            <textarea id="t" value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} rows={5} placeholder={t(L("e.g. Next inflation report comes in clearly above expectations", "ex. Le prochain rapport d'inflation ressort nettement au-dessus des attentes", "مثال: يأتي تقرير التضخم القادم أعلى بوضوح من التوقعات"))} className="w-full resize-none rounded-xl border border-line bg-surface-2/60 p-3 text-sm outline-none focus:border-gold" /></div>
        )}
        {quota && <p className="text-xs text-muted">{quota.limit === null ? t(L("Unlimited analyses on your plan.", "Analyses illimitées avec votre offre.", "تحليلات غير محدودة في باقتك.")) : `${Math.min(used, quota.limit)} / ${quota.limit} ${t(L("analyses used today", "analyses utilisées aujourd'hui", "تحليلات مستخدمة اليوم"))}`}</p>}
        <button onClick={run} disabled={busy || reached || (mode === "simulate" && text.trim().length < 5)} className={`${btn("primary")} w-full`}><Sparkles className="size-4" />{busy ? t(L("Analysing…", "Analyse en cours…", "جارٍ التحليل…")) : t(cta)}</button>
        {reached && <Link href="/pricing" className="block text-center text-xs text-gold underline">{t(L("Unlock unlimited analyses", "Débloquer des analyses illimitées", "افتح تحليلات غير محدودة"))}</Link>}
      </div>

      <div aria-live="polite">
        {busy && <div className="card space-y-3 p-6" role="status">{[90, 75, 85, 60].map((w, i) => <div key={i} className="skeleton h-4" style={{ width: `${w}%` }} />)}</div>}
        {err && !busy && <ErrorState title={t(eh)} desc={t(ed)} action={err === "limit_reached" ? <Link href="/pricing" className={btn("primary")}>{t(ui.seePlans)}</Link> : err === "no_watched_markets" ? <Link href="/markets" className={btn("primary")}>{t(L("Choose markets", "Choisir des marchés", "اختر الأسواق"))}</Link> : undefined} />}
        {!out && !busy && !err && (
          <div className="card grid h-full min-h-72 place-items-center p-10 text-center">
            <div><div className="mx-auto mb-4 grid size-12 place-items-center rounded-2xl bg-gold-soft text-gold"><Sparkles className="size-5" /></div>
              <p className="max-w-sm text-sm leading-relaxed text-muted">{t(L("Your analysis will appear here, written as an explanation: mechanisms, context and what could change the picture.", "Votre analyse apparaîtra ici, rédigée comme une explication : mécanismes, contexte et ce qui pourrait changer la donne.", "سيظهر تحليلك هنا مكتوبًا كشرح: الآليات والسياق وما قد يغيّر الصورة."))}</p></div>
          </div>
        )}
        {out && !busy && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            {sections.length >= 3 ? (
              <div className="space-y-4">
                <div className="grid gap-4 md:grid-cols-3">
                  {sections.slice(0, 3).map((s, i) => (
                    <div key={s.heading} className={cn("card border-t-4 p-5", SCEN_TONE[i].ring)}><Badge tone={SCEN_TONE[i].tone} className="mb-3">{s.heading}</Badge><Markdown text={s.body} className="text-sm" /></div>
                  ))}
                </div>
                {sections[3] && <div className="card p-5"><h3 className="mb-1 font-display text-xl font-semibold text-gold">{sections[3].heading}</h3><Markdown text={sections[3].body} className="text-sm" /></div>}
              </div>
            ) : <div className="card p-6 sm:p-8"><Markdown text={out.text} /></div>}
            {out.sources.length > 0 && <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-faint"><span>{t(ui.sources)}:</span>{out.sources.map((s) => s.ref.startsWith("/") ? <Link key={s.ref} href={s.ref} className="rounded-full border border-line px-2.5 py-1 text-muted hover:border-gold hover:text-gold">{s.title}</Link> : <span key={s.ref} className="rounded-full border border-line px-2.5 py-1">{s.title}</span>)}</div>}
          </motion.div>
        )}
      </div>
    </div>
  );
}
