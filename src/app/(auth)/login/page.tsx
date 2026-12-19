import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/AuthForm";
import { L } from "@/i18n";
import { getT } from "@/i18n/server";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const safe = next && next.startsWith("/") && !next.startsWith("//") ? next : "/markets";
  if ((await getViewer()).user) redirect(safe);
  const { t } = await getT();
  return (
    <>
      <h1 className="font-display text-4xl font-semibold">{t(L("Welcome back", "Bon retour", "أهلًا بعودتك"))}</h1>
      <p className="mb-8 mt-2 text-sm text-muted">{t(L("Sign in to continue your analysis.", "Connectez-vous pour poursuivre votre analyse.", "سجّل الدخول لمتابعة تحليلك."))}</p>
      <AuthForm mode="login" next={safe} />
    </>
  );
}
