"use client";
import Link from "next/link";
import { useActionState } from "react";
import { loginAction, registerAction, type FormState } from "@/lib/auth-actions";
import { L } from "@/i18n";
import { useT } from "@/i18n/client";
import { errorMessages, ui } from "@/i18n/ui";
import { btn } from "@/components/ui/primitives";

const field = "h-12 w-full rounded-xl border border-line bg-surface-2/60 px-4 text-sm outline-none transition placeholder:text-faint focus:border-gold focus:ring-2 focus:ring-gold/25";

export function AuthForm({ mode, next }: { mode: "login" | "register"; next: string }) {
  const { t } = useT();
  const [state, action, pending] = useActionState<FormState, FormData>(mode === "login" ? loginAction : registerAction, {});
  const err = state.error ? errorMessages[state.error as keyof typeof errorMessages] : null;
  const lbl = "mb-1.5 block text-xs font-medium text-muted";
  return (
    <form action={action} className="space-y-4" noValidate>
      <input type="hidden" name="next" value={next} />
      {mode === "register" && (
        <div><label className={lbl} htmlFor="name">{t(L("Full name", "Nom complet", "الاسم الكامل"))}</label><input id="name" name="name" autoComplete="name" required className={field} /></div>
      )}
      <div><label className={lbl} htmlFor="email">{t(L("E-mail", "E-mail", "البريد الإلكتروني"))}</label><input id="email" name="email" type="email" autoComplete="email" required dir="ltr" className={field} /></div>
      <div><label className={lbl} htmlFor="password">{t(L("Password", "Mot de passe", "كلمة المرور"))}</label>
        <input id="password" name="password" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} required minLength={mode === "register" ? 8 : undefined} dir="ltr" className={field} />
        {mode === "register" && <p className="mt-1.5 text-xs text-faint">{t(L("At least 8 characters.", "Au moins 8 caractères.", "8 أحرف على الأقل."))}</p>}
      </div>
      {mode === "register" && (
        <label className="flex items-start gap-2.5 text-xs leading-relaxed text-muted">
          <input type="checkbox" name="terms" className="mt-0.5 size-4 accent-[var(--gold)]" />
          <span>{t(L("I understand this platform is educational and not investment advice, and I accept the ", "Je comprends que cette plateforme est éducative et ne constitue pas un conseil en investissement, et j'accepte les ", "أفهم أن هذه المنصة تعليمية وليست نصيحة استثمارية، وأقبل "))}<Link href="/legal" className="text-gold underline">{t(L("terms", "conditions", "الشروط"))}</Link>.</span>
        </label>
      )}
      {err && <p role="alert" className="rounded-lg border border-down/30 bg-down/10 px-3 py-2 text-sm text-down">{t(err)}</p>}
      <button disabled={pending} className={`${btn("primary", "lg")} w-full`}>{pending ? t(ui.loading) + "…" : t(mode === "login" ? ui.signIn : ui.signUp)}</button>
      <p className="text-center text-sm text-muted">
        {mode === "login" ? t(L("New here?", "Nouveau ici ?", "جديد هنا؟")) : t(L("Already have an account?", "Déjà un compte ?", "لديك حساب؟"))}{" "}
        <Link href={`${mode === "login" ? "/register" : "/login"}${next !== "/markets" ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-medium text-gold hover:underline">{t(mode === "login" ? ui.signUp : ui.signIn)}</Link>
      </p>
    </form>
  );
}
