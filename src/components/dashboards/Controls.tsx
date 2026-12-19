"use client";
import { useActionState, useState, useTransition } from "react";
import { addWidgetAction, createDashboardAction } from "@/lib/actions";
import type { FormState } from "@/lib/auth-actions";
import { WIDGET_LABEL, WIDGET_TYPES } from "@/config/widgets";
import { L } from "@/i18n";
import { useT } from "@/i18n/client";
import { errorMessages, ui } from "@/i18n/ui";
import { btn } from "@/components/ui/primitives";

const sel = "h-10 rounded-xl border border-line bg-surface-2/60 px-3 text-sm outline-none focus:border-gold";
export function CreateDashboard() {
  const { t } = useT();
  const [s, action, pending] = useActionState<FormState, FormData>(createDashboardAction, {});
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <input name="name" required minLength={2} maxLength={60} placeholder={t(L("New dashboard name", "Nom du nouveau tableau", "اسم اللوحة الجديدة"))} aria-label="name" className={`${sel} w-64`} />
      <button disabled={pending} className={btn("primary", "sm")}>{t(ui.create)}</button>
      {s.error && <span role="alert" className="text-sm text-down">{t(errorMessages[s.error as keyof typeof errorMessages] ?? ui.errorDesc)}</span>}
    </form>
  );
}
export function AddWidget({ id, markets }: { id: string; markets: { slug: string; symbol: string }[] }) {
  const { t } = useT();
  const [type, setType] = useState<string>("market");
  const [ref, setRef] = useState(markets[0]?.slug ?? "");
  const [pending, start] = useTransition();
  return (
    <div className="flex flex-wrap items-center gap-2">
      <select aria-label="widget" value={type} onChange={(e) => setType(e.target.value)} className={sel}>{WIDGET_TYPES.map((w) => <option key={w} value={w}>{t(WIDGET_LABEL[w])}</option>)}</select>
      {type === "market" && <select aria-label="market" value={ref} onChange={(e) => setRef(e.target.value)} className={sel}>{markets.map((m) => <option key={m.slug} value={m.slug}>{m.symbol}</option>)}</select>}
      <button disabled={pending} onClick={() => start(() => { void addWidgetAction(id, type, type === "market" ? ref : undefined); })} className={btn("outline", "sm")}>+ {t(ui.add)}</button>
    </div>
  );
}
