"use client";
import { useActionState, useState } from "react";
import { changePasswordAction, deleteAccountAction, savePrefsAction, updateProfileAction } from "@/lib/actions";
import type { FormState } from "@/lib/auth-actions";
import { LOCALES, LOCALE_META, L } from "@/i18n";
import { useT } from "@/i18n/client";
import { errorMessages, ui } from "@/i18n/ui";
import { btn } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

const field = "h-11 w-full rounded-xl border border-line bg-surface-2/60 px-3 text-sm outline-none focus:border-gold";
const lbl = "mb-1.5 block text-xs font-medium text-muted";
function Msg({ s }: { s: FormState }) {
  const { t } = useT();
  if (s.error) return <p role="alert" className="text-sm text-down">{t(errorMessages[s.error as keyof typeof errorMessages] ?? ui.errorDesc)}</p>;
  if (s.ok) return <p role="status" className="text-sm text-up">{t(ui.saved)}</p>;
  return null;
}

export function ProfileForm({ name, email }: { name: string; email: string }) {
  const { t } = useT();
  const [s, a, p] = useActionState<FormState, FormData>(updateProfileAction, {});
  return (
    <form action={a} className="space-y-4">
      <div><label className={lbl} htmlFor="pn">{t(L("Full name", "Nom complet", "الاسم الكامل"))}</label><input id="pn" name="name" defaultValue={name} required minLength={2} maxLength={80} className={field} /></div>
      <div><label className={lbl} htmlFor="pe">{t(L("E-mail", "E-mail", "البريد الإلكتروني"))}</label><input id="pe" value={email} readOnly dir="ltr" className={`${field} opacity-70`} /></div>
      <div className="flex items-center gap-4"><button disabled={p} className={btn("primary")}>{t(ui.save)}</button><Msg s={s} /></div>
    </form>
  );
}
export function PasswordForm() {
  const { t } = useT();
  const [s, a, p] = useActionState<FormState, FormData>(changePasswordAction, {});
  return (
    <form action={a} className="space-y-4">
      <div><label className={lbl} htmlFor="cp">{t(L("Current password", "Mot de passe actuel", "كلمة المرور الحالية"))}</label><input id="cp" name="current" type="password" autoComplete="current-password" required dir="ltr" className={field} /></div>
      <div><label className={lbl} htmlFor="np">{t(L("New password", "Nouveau mot de passe", "كلمة المرور الجديدة"))}</label><input id="np" name="next" type="password" autoComplete="new-password" required minLength={8} dir="ltr" className={field} /></div>
      <div className="flex items-center gap-4"><button disabled={p} className={btn("outline")}>{t(L("Change password", "Changer le mot de passe", "تغيير كلمة المرور"))}</button><Msg s={s} /></div>
    </form>
  );
}
export function DeleteAccountForm() {
  const { t } = useT();
  const [open, setOpen] = useState(false);
  const [s, a, p] = useActionState<FormState, FormData>(deleteAccountAction, {});
  if (!open) return <button onClick={() => setOpen(true)} className={`${btn("outline")} border-down/40 text-down`}>{t(L("Delete my account", "Supprimer mon compte", "حذف حسابي"))}</button>;
  return (
    <form action={a} className="space-y-3 rounded-xl border border-down/30 bg-down/5 p-4">
      <p className="text-sm">{t(L("This permanently deletes your account, preferences, alerts, dashboards, API keys and AI history. Active subscriptions must be cancelled in Billing first. Enter your password to confirm.", "Cela supprime définitivement votre compte, préférences, alertes, tableaux, clés API et historique IA. Annulez d'abord les abonnements actifs dans Facturation. Saisissez votre mot de passe pour confirmer.", "يحذف هذا حسابك وتفضيلاتك وتنبيهاتك ولوحاتك ومفاتيح API وسجل الذكاء الاصطناعي نهائيًا. ألغِ الاشتراكات الفعالة أولًا من الفوترة. أدخل كلمة المرور للتأكيد."))}</p>
      <input name="password" type="password" required dir="ltr" aria-label="password" className={field} />
      <div className="flex items-center gap-3"><button disabled={p} className={`${btn("primary")} !bg-down`}>{t(ui.delete)}</button><button type="button" onClick={() => setOpen(false)} className={btn("ghost")}>{t(ui.cancel)}</button><Msg s={s} /></div>
    </form>
  );
}

export function PrefsForm({ locale, theme, watched, markets }: { locale: string; theme: string; watched: string[]; markets: { slug: string; symbol: string }[] }) {
  const { t } = useT();
  const [s, a, p] = useActionState<FormState, FormData>(savePrefsAction, {});
  const opt = (checked: boolean) => cn("flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-sm transition", checked ? "border-gold bg-gold-soft text-gold" : "border-line text-muted hover:border-gold/40");
  return (
    <form action={a} className="space-y-8">
      <fieldset><legend className="mb-3 font-display text-xl font-semibold">{t(ui.language)}</legend>
        <div className="flex flex-wrap gap-2">{LOCALES.map((l) => <label key={l} className="cursor-pointer"><input type="radio" name="locale" value={l} defaultChecked={l === locale} className="peer sr-only" /><span className="block rounded-xl border border-line px-4 py-2.5 text-sm text-muted transition peer-checked:border-gold peer-checked:bg-gold-soft peer-checked:text-gold peer-focus-visible:outline">{LOCALE_META[l].label}</span></label>)}</div></fieldset>
      <fieldset><legend className="mb-3 font-display text-xl font-semibold">{t(ui.theme)}</legend>
        <div className="flex gap-2">{(["dark", "light"] as const).map((v) => <label key={v} className="cursor-pointer"><input type="radio" name="theme" value={v} defaultChecked={v === theme} className="peer sr-only" /><span className="block rounded-xl border border-line px-4 py-2.5 text-sm text-muted transition peer-checked:border-gold peer-checked:bg-gold-soft peer-checked:text-gold peer-focus-visible:outline">{t(v === "dark" ? ui.dark : ui.light)}</span></label>)}</div></fieldset>
      <fieldset><legend className="mb-1 font-display text-xl font-semibold">{t(L("Watched markets", "Marchés suivis", "الأسواق المتابَعة"))}</legend><p className="mb-3 text-sm text-muted">{t(L("Used for your personalised briefing and dashboards.", "Utilisés pour votre briefing personnalisé et vos tableaux de bord.", "تُستخدم في إحاطتك الشخصية ولوحاتك."))}</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5">{markets.map((m) => <label key={m.slug} className="cursor-pointer"><input type="checkbox" name="watched" value={m.slug} defaultChecked={watched.includes(m.slug)} className="peer sr-only" /><span className="block rounded-xl border border-line px-3 py-2.5 text-center text-sm text-muted transition peer-checked:border-gold peer-checked:bg-gold-soft peer-checked:text-gold peer-focus-visible:outline">{m.symbol}</span></label>)}</div></fieldset>
      <div className="flex items-center gap-4"><button disabled={p} className={btn("primary")}>{t(ui.save)}</button><Msg s={s} /></div>
      <span className="hidden">{opt(false)}</span>
    </form>
  );
}

export function BillingButtons({ canManage }: { canManage: boolean }) {
  const { t } = useT();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(false);
  async function go() {
    setBusy(true); setErr(false);
    try { const r = await fetch("/api/billing/portal", { method: "POST" }); const j = (await r.json()) as { url?: string }; if (!r.ok || !j.url) throw new Error(); window.location.href = j.url; } catch { setErr(true); setBusy(false); }
  }
  if (!canManage) return null;
  return <div><button onClick={go} disabled={busy} className={btn("outline")}>{t(L("Manage or cancel subscription", "Gérer ou annuler l'abonnement", "إدارة الاشتراك أو إلغاؤه"))}</button>{err && <p role="alert" className="mt-2 text-sm text-down">{t(ui.errorDesc)}</p>}</div>;
}
