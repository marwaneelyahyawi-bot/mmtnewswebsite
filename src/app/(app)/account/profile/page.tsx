import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { DeleteAccountForm, PasswordForm, ProfileForm } from "@/components/account/Forms";
import { ButtonLink, Card, PageHeader, PlanBadge } from "@/components/ui/primitives";
import { L } from "@/i18n";
import { getT } from "@/i18n/server";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  const { t, locale } = await getT();
  const v = await getViewer();
  if (!v.user) redirect("/login?next=/account/profile");
  return (
    <>
      <PageHeader eyebrow={t(L("Account", "Compte", "الحساب"))} title={t(L("Profile", "Profil", "الملف الشخصي"))} badge={<PlanBadge plan={v.plan} locale={locale} />} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6"><h2 className="mb-4 font-display text-2xl font-semibold">{t(L("Your details", "Vos informations", "بياناتك"))}</h2><ProfileForm name={v.user.name} email={v.user.email} /></Card>
        <Card className="p-6"><h2 className="mb-4 font-display text-2xl font-semibold">{t(L("Password", "Mot de passe", "كلمة المرور"))}</h2><PasswordForm /></Card>
        <Card className="p-6"><h2 className="mb-2 font-display text-2xl font-semibold">{t(L("Your data", "Vos données", "بياناتك الشخصية"))}</h2><p className="mb-4 text-sm text-muted">{t(L("Download a copy of everything we store about you.", "Téléchargez une copie de tout ce que nous conservons sur vous.", "نزّل نسخة من كل ما نحتفظ به عنك."))}</p><ButtonLink href="/api/account/export" variant="outline">{t(L("Export my data (JSON)", "Exporter mes données (JSON)", "تصدير بياناتي (JSON)"))}</ButtonLink></Card>
        <Card className="border-down/20 p-6"><h2 className="mb-2 font-display text-2xl font-semibold">{t(L("Delete account", "Supprimer le compte", "حذف الحساب"))}</h2><DeleteAccountForm /></Card>
      </div>
    </>
  );
}
