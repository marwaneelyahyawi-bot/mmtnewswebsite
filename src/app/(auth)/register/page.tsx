import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/AuthForm";
import { L } from "@/i18n";
import { getT } from "@/i18n/server";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Create account" };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const safe = next && next.startsWith("/") && !next.startsWith("//") ? next : "/markets";
  if ((await getViewer()).user) redirect(safe);
  const { t } = await getT();
  return (
    <>
      <h1 className="font-display text-4xl font-semibold">{t(L("Create your free account", "Créez votre compte gratuit", "أنشئ حسابك المجاني"))}</h1>
      <p className="mb-8 mt-2 text-sm text-muted">{t(L("No card needed. Upgrade whenever you want deeper analysis.", "Sans carte bancaire. Passez à l'offre supérieure quand vous voulez une analyse plus poussée.", "بدون بطاقة. رقِّ باقتك متى أردت تحليلًا أعمق."))}</p>
      <AuthForm mode="register" next={safe} />
    </>
  );
}
