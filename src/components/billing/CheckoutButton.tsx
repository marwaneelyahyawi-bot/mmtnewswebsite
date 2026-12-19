"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PLAN_ORDER, planRank, type PlanId } from "@/config/entitlements";
import { L } from "@/i18n";
import { useT } from "@/i18n/client";
import { ui } from "@/i18n/ui";
import { btn } from "@/components/ui/primitives";

export function CheckoutButton({ plan, current, loggedIn, highlight }: { plan: PlanId; current: PlanId; loggedIn: boolean; highlight?: boolean }) {
  const { t } = useT();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const isCurrent = loggedIn && plan === current;
  const isDowngrade = loggedIn && planRank(plan) < planRank(current);
  async function go() {
    if (plan === "free") return router.push(loggedIn ? "/markets" : "/register");
    if (!loggedIn) return router.push("/register?next=/pricing");
    setBusy(true); setErr(null);
    try {
      const res = await fetch("/api/billing/checkout", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ plan }) });
      const j = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !j.url) throw new Error(j.error);
      window.location.href = j.url;
    } catch {
      setErr(t(L("Payment couldn't be started. Please try again shortly.", "Le paiement n'a pas pu démarrer. Réessayez dans un instant.", "تعذّر بدء الدفع. حاول مجددًا بعد قليل.")));
      setBusy(false);
    }
  }
  return (
    <div>
      <button onClick={go} disabled={busy || isCurrent || (isDowngrade && plan !== "free")} className={`${btn(highlight ? "primary" : "outline", "lg")} w-full`}>
        {isCurrent ? t(ui.currentPlan) : busy ? t(ui.loading) + "…" : plan === "free" ? t(ui.getStarted) : `${t(ui.upgrade)} · ${PLAN_ORDER.includes(plan) ? "" : ""}${t(L("Choose", "Choisir", "اختيار"))}`}
      </button>
      {err && <p role="alert" className="mt-2 text-xs text-down">{err}</p>}
    </div>
  );
}
