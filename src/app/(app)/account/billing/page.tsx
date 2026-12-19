import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { BillingButtons } from "@/components/account/Forms";
import { Badge, ButtonLink, Card, PageHeader, PlanBadge } from "@/components/ui/primitives";
import { FEATURES, LIMITS, PLANS, featuresOf } from "@/config/entitlements";
import { getSubscription } from "@/payments/subscriptions";
import { L, fmtDate } from "@/i18n";
import { getT } from "@/i18n/server";
import { ui } from "@/i18n/ui";
import { usedToday } from "@/lib/usage";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Billing" };

export default async function BillingPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { t, locale } = await getT();
  const v = await getViewer();
  if (!v.user) redirect("/login?next=/account/billing");
  const [sub, chatUsed, impactUsed] = await Promise.all([getSubscription(v.user.id), usedToday(v.user.id, "ai_chat"), usedToday(v.user.id, "impact")]);
  const { status } = await searchParams;
  const paid = v.plan !== "free" && v.user.role !== "admin";
  return (
    <>
      <PageHeader eyebrow={t(L("Account", "Compte", "الحساب"))} title={t(L("Billing & subscription", "Facturation et abonnement", "الفوترة والاشتراك"))} />
      {status === "success" && <p role="status" className="mb-6 rounded-xl border border-up/30 bg-up/10 p-4 text-sm text-up">{t(L("Thank you. Your plan is active. It can take a few seconds to appear after payment.", "Merci. Votre offre est active. Elle peut mettre quelques secondes à apparaître après le paiement.", "شكرًا لك. باقتك فعّالة. قد يستغرق ظهورها بضع ثوانٍ بعد الدفع."))}</p>}
      {status === "cancelled" && <p role="status" className="mb-6 rounded-xl border border-line bg-surface-2 p-4 text-sm">{t(L("Your subscription has been cancelled.", "Votre abonnement a été annulé.", "تم إلغاء اشتراكك."))}</p>}
      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <Card className="p-6">
          <div className="flex items-start justify-between"><div><div className="text-xs uppercase tracking-wider text-faint">{t(ui.currentPlan)}</div><h2 className="font-display text-4xl font-semibold text-gold">{t(PLANS[v.plan].name)}</h2></div><PlanBadge plan={v.plan} locale={locale} /></div>
          <p className="mt-2 text-sm text-muted">{t(PLANS[v.plan].tagline)}</p>
          {v.user.role === "admin" && <p className="mt-3 text-xs text-faint">{t(L("Administrator accounts have Premium access.", "Les comptes administrateurs ont l'accès Premium.", "حسابات المشرفين لها وصول بريميوم."))}</p>}
          {paid && sub && <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-line pt-5 text-sm"><div><dt className="text-xs text-faint">{t(L("Status", "Statut", "الحالة"))}</dt><dd><Badge tone={sub.status === "active" ? "up" : "warn"}>{sub.status}</Badge></dd></div>
            <div><dt className="text-xs text-faint">{sub.cancelAtPeriodEnd ? t(L("Access until", "Accès jusqu'au", "الوصول حتى")) : t(L("Renews", "Renouvellement", "التجديد"))}</dt><dd className="num">{sub.currentPeriodEnd ? fmtDate(sub.currentPeriodEnd, locale, { day: "numeric", month: "long", year: "numeric" }) : "—"}</dd></div></dl>}
          <div className="mt-6 flex flex-wrap gap-3">{v.plan !== "premium" && <ButtonLink href="/pricing" arrow>{t(ui.upgrade)}</ButtonLink>}<BillingButtons canManage={paid && !!sub} /></div>
        </Card>
        <Card className="p-6">
          <h2 className="mb-4 font-display text-2xl font-semibold">{t(L("Today's usage", "Utilisation du jour", "استخدام اليوم"))}</h2>
          <dl className="space-y-3 text-sm"><div className="flex justify-between"><dt className="text-muted">{t(L("AI questions", "Questions IA", "أسئلة المساعد"))}</dt><dd className="num font-semibold">{chatUsed} / {LIMITS[v.plan].aiChatPerDay ?? "∞"}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">{t(L("Impact analyses", "Analyses d'impact", "تحليلات الأثر"))}</dt><dd className="num font-semibold">{impactUsed} / {LIMITS[v.plan].impactPerDay ?? "∞"}</dd></div></dl>
        </Card>
      </div>
      <Card className="mt-6 p-6"><h2 className="mb-4 font-display text-2xl font-semibold">{t(L("Included in your plan", "Inclus dans votre offre", "ما تشمله باقتك"))}</h2>
        <ul className="grid gap-2 text-sm sm:grid-cols-2">{(["free", "pro", "premium"] as const).filter((p) => v.plan === "premium" || p === "free" || (v.plan === "pro" && p === "pro")).flatMap((p) => featuresOf(p)).map((f) => <li key={f} className="flex gap-2"><span className="text-gold">✓</span>{t(FEATURES[f].name)}</li>)}</ul></Card>
    </>
  );
}
