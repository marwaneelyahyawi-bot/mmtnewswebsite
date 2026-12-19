"use client";
import { useActionState } from "react";
import { createAlertAction } from "@/lib/actions";
import type { FormState } from "@/lib/auth-actions";
import { L } from "@/i18n";
import { useT } from "@/i18n/client";
import { errorMessages, ui } from "@/i18n/ui";
import { btn } from "@/components/ui/primitives";

const sel = "h-11 w-full rounded-xl border border-line bg-surface-2/60 px-3 text-sm outline-none focus:border-gold";
export function AlertForm({ indicators, markets, defaultIndicator }: { indicators: { id: string; label: string }[]; markets: { slug: string; label: string }[]; defaultIndicator?: string }) {
  const { t } = useT();
  const [state, action, pending] = useActionState<FormState, FormData>(createAlertAction, {});
  const err = state.error ? errorMessages[state.error as keyof typeof errorMessages] : null;
  const lbl = "mb-1.5 block text-xs font-medium text-muted";
  return (
    <form action={action} className="card grid gap-4 p-5 md:grid-cols-4 md:items-end">
      <div><label className={lbl} htmlFor="ind">{t(L("Release", "Publication", "الإصدار"))}</label><select id="ind" name="indicatorId" defaultValue={defaultIndicator} className={sel}>{indicators.map((i) => <option key={i.id} value={i.id}>{i.label}</option>)}</select></div>
      <div><label className={lbl} htmlFor="mk">{t(L("Market (optional)", "Marché (optionnel)", "السوق (اختياري)"))}</label><select id="mk" name="marketSlug" className={sel}><option value="">—</option>{markets.map((m) => <option key={m.slug} value={m.slug}>{m.label}</option>)}</select></div>
      <div><label className={lbl} htmlFor="lead">{t(L("Remind me before", "Me prévenir avant", "ذكّرني قبل"))}</label>
        <select id="lead" name="leadMinutes" defaultValue="30" className={sel}>{[[5, "5 min"], [15, "15 min"], [30, "30 min"], [60, "1 h"], [120, "2 h"], [1440, "24 h"]].map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
      <button disabled={pending} className={btn("primary")}>{pending ? t(ui.loading) + "…" : t(L("Create alert", "Créer l'alerte", "إنشاء التنبيه"))}</button>
      {err && <p role="alert" className="text-sm text-down md:col-span-4">{t(err)}</p>}
      {state.ok && <p role="status" className="text-sm text-up md:col-span-4">{t(ui.saved)}</p>}
    </form>
  );
}
