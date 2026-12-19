import type { Metadata } from "next";
import { CheckoutButton } from "@/components/billing/CheckoutButton";
import { Reveal } from "@/components/motion";
import { Badge } from "@/components/ui/primitives";
import { Check } from "@/components/ui/icons";
import { FEATURES, LIMITS, PLANS, PLAN_ORDER, can, featuresOf, type FeatureId, type PlanId } from "@/config/entitlements";
import { L } from "@/i18n";
import { getT } from "@/i18n/server";
import { ui } from "@/i18n/ui";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Pricing" };

const INHERIT: Record<PlanId, string> = { free: "", pro: "Everything in Free, plus", premium: "Everything in Pro, plus" };
const INHERIT_T = {
  pro: L("Everything in Free, plus", "Tout ce qui est dans Gratuit, plus", "كل ما في المجاني، بالإضافة إلى"),
  premium: L("Everything in Pro, plus", "Tout ce qui est dans Pro, plus", "كل ما في برو، بالإضافة إلى"),
};
const FAQ = [
  { q: L("How do payments work?", "Comment fonctionnent les paiements ?", "كيف يعمل الدفع؟"), a: L("Payments are processed by an international merchant of record that accepts cards and handles VAT and invoices for you.", "Les paiements sont traités par un marchand officiel international qui accepte les cartes et gère la TVA et les factures pour vous.", "تتم معالجة المدفوعات عبر تاجر رسمي دولي يقبل البطاقات ويتولى الضريبة والفواتير نيابةً عنك.") },
  { q: L("Can I switch plans?", "Puis-je changer d'offre ?", "هل يمكنني تغيير الباقة؟"), a: L("Yes, upgrade at any time from this page. To downgrade or cancel, use your billing page; access continues until the end of the paid period.", "Oui, passez à l'offre supérieure à tout moment ici. Pour rétrograder ou annuler, utilisez votre page de facturation ; l'accès continue jusqu'à la fin de la période payée.", "نعم، يمكنك الترقية في أي وقت من هذه الصفحة. للتخفيض أو الإلغاء استخدم صفحة الفوترة؛ ويستمر الوصول حتى نهاية الفترة المدفوعة.") },
  { q: L("What does the Free plan really include?", "Que comprend vraiment l'offre gratuite ?", "ماذا تشمل الباقة المجانية فعلًا؟"), a: L("Today's economic calendar, indicator explanations, Actual vs Forecast vs Previous, news summaries, 3 AI questions a day and one market-impact analysis a day. It is a real tool, not a trial.", "Le calendrier du jour, les explications d'indicateurs, Réel vs Prévision vs Précédent, les résumés d'actualités, 3 questions IA par jour et une analyse d'impact par jour. C'est un vrai outil, pas un essai.", "تقويم اليوم وشروحات المؤشرات والفعلي مقابل المتوقع والسابق وملخصات الأخبار و3 أسئلة يوميًا للمساعد وتحليل أثر واحد يوميًا. هي أداة حقيقية وليست تجربة.") },
];

export default async function PricingPage() {
  const { t } = await getT();
  const v = await getViewer();
  const all = Object.keys(FEATURES) as FeatureId[];
  return (
    <div className="mx-auto max-w-[1240px] px-4 py-16 sm:px-8">
      <Reveal className="mx-auto mb-14 max-w-2xl text-center">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-gold">{t(L("Pricing", "Tarifs", "الأسعار"))}</p>
        <h1 className="font-display text-5xl font-semibold sm:text-6xl">{t(L("Pick the depth you need", "Choisissez la profondeur dont vous avez besoin", "اختر العمق الذي تحتاجه"))}</h1>
        <p className="mt-4 text-muted">{t(L("Pro is advanced economic analysis. Premium is the global economy, cross-market relationships and scenario building.", "Pro, c'est l'analyse économique avancée. Premium, c'est l'économie mondiale, les relations entre marchés et la construction de scénarios.", "برو هو التحليل الاقتصادي المتقدم. بريميوم هو الاقتصاد العالمي والعلاقات بين الأسواق وبناء السيناريوهات."))}</p>
      </Reveal>

      <div className="grid items-stretch gap-5 lg:grid-cols-3">
        {PLAN_ORDER.map((p, i) => (
          <Reveal key={p} delay={i * 0.08} className="h-full">
            <div className={`card relative flex h-full flex-col p-7 ${p === "pro" ? "border-gold/60 shadow-[0_0_70px_-30px_var(--gold)]" : ""}`}>
              {p === "pro" && <Badge tone="gold" className="absolute -top-3 start-7">{t(L("Most popular", "Le plus populaire", "الأكثر شيوعًا"))}</Badge>}
              <h2 className="font-display text-3xl font-semibold">{t(PLANS[p].name)}</h2>
              <p className="mt-1 min-h-10 text-sm text-muted">{t(PLANS[p].tagline)}</p>
              <p className="mt-5 font-display text-5xl font-semibold">${PLANS[p].priceUsd}<span className="text-sm font-normal text-faint"> {t(ui.perMonth)}</span></p>
              <div className="my-6"><CheckoutButton plan={p} current={v.plan} loggedIn={!!v.user} highlight={p === "pro"} /></div>
              {p !== "free" && <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-gold">{t(INHERIT_T[p])}</p>}
              <ul className="space-y-2.5 text-sm">
                {featuresOf(p).map((f) => <li key={f} className="flex gap-2.5"><Check className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden /><span>{t(FEATURES[f].name)}</span></li>)}
              </ul>
            </div>
          </Reveal>
        ))}
      </div>

      <section className="mt-24" aria-labelledby="compare">
        <h2 id="compare" className="mb-6 text-center font-display text-3xl font-semibold">{t(L("Compare every feature", "Comparez chaque fonctionnalité", "قارن كل ميزة"))}</h2>
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead><tr className="border-b border-line text-start text-xs uppercase tracking-wider text-faint">
              <th className="p-4 text-start font-medium">{t(L("Feature", "Fonctionnalité", "الميزة"))}</th>
              {PLAN_ORDER.map((p) => <th key={p} className="p-4 text-center font-medium">{t(PLANS[p].name)}</th>)}
            </tr></thead>
            <tbody>
              {all.map((f) => (
                <tr key={f} className="border-b border-line/60 last:border-0 hover:bg-surface-2/50">
                  <td className="p-4">{t(FEATURES[f].name)}</td>
                  {PLAN_ORDER.map((p) => <td key={p} className="p-4 text-center">{can(p, f) ? <Check className="mx-auto size-4 text-gold" aria-label="included" /> : <span className="text-faint" aria-label="not included">–</span>}</td>)}
                </tr>
              ))}
              <tr className="bg-surface-2/40"><td className="p-4">{t(L("AI questions per day", "Questions IA par jour", "أسئلة المساعد يوميًا"))}</td>{PLAN_ORDER.map((p) => <td key={p} className="p-4 text-center">{LIMITS[p].aiChatPerDay ?? "∞"}</td>)}</tr>
              <tr className="bg-surface-2/40"><td className="p-4">{t(L("Custom alerts", "Alertes personnalisées", "التنبيهات المخصصة"))}</td>{PLAN_ORDER.map((p) => <td key={p} className="p-4 text-center">{LIMITS[p].alerts || "–"}</td>)}</tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="mx-auto mt-20 max-w-3xl space-y-3">
        {FAQ.map((f) => (
          <details key={f.q.en} className="card group p-5 open:border-gold/40">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">{t(f.q)}<span className="text-gold transition group-open:rotate-45">+</span></summary>
            <p className="mt-3 leading-relaxed text-muted">{t(f.a)}</p>
          </details>
        ))}
      </section>
      <span hidden>{INHERIT.free}</span>
    </div>
  );
}
