"use client";
import { useActionState } from "react";
import { createApiKeyAction } from "@/lib/actions";
import type { FormState } from "@/lib/auth-actions";
import { L } from "@/i18n";
import { useT } from "@/i18n/client";
import { errorMessages, ui } from "@/i18n/ui";
import { btn } from "@/components/ui/primitives";

export function CreateKey() {
  const { t } = useT();
  const [s, action, pending] = useActionState<FormState, FormData>(createApiKeyAction, {});
  return (
    <div className="card p-5">
      <form action={action} className="flex flex-wrap items-end gap-3">
        <label className="flex-1 text-xs text-muted">{t(L("Key name", "Nom de la clé", "اسم المفتاح"))}<input name="name" required minLength={2} maxLength={60} placeholder="my-app" className="mt-1 h-11 w-full min-w-48 rounded-xl border border-line bg-surface-2/60 px-3 text-sm outline-none focus:border-gold" /></label>
        <button disabled={pending} className={btn("primary")}>{t(L("Create key", "Créer la clé", "إنشاء المفتاح"))}</button>
      </form>
      {s.error && <p role="alert" className="mt-3 text-sm text-down">{t(errorMessages[s.error as keyof typeof errorMessages] ?? ui.errorDesc)}</p>}
      {s.secret && (
        <div className="mt-4 rounded-xl border border-gold/40 bg-gold-soft p-4" role="status">
          <p className="mb-2 text-sm font-medium">{t(L("Copy your key now. For security it will never be shown again.", "Copiez votre clé maintenant. Par sécurité, elle ne sera plus jamais affichée.", "انسخ مفتاحك الآن. لأسباب أمنية لن يُعرض مرة أخرى."))}</p>
          <code dir="ltr" className="block break-all rounded-lg bg-bg p-3 text-xs">{s.secret}</code>
        </div>
      )}
    </div>
  );
}
