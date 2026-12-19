import { ButtonLink } from "@/components/ui/primitives";
import { LogoMark } from "@/components/brand/Logo";
import { getT } from "@/i18n/server";
import { L } from "@/i18n";

export default async function NotFound() {
  const { t } = await getT();
  return (
    <main className="grid min-h-dvh place-items-center px-6 text-center">
      <div>
        <div className="mb-6 flex justify-center"><LogoMark size={96} /></div>
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gold">404</p>
        <h1 className="mt-2 font-display text-4xl font-semibold">{t(L("This page doesn't exist", "Cette page n'existe pas", "هذه الصفحة غير موجودة"))}</h1>
        <p className="mx-auto mt-3 max-w-md text-muted">{t(L("The link may be outdated. Head back to the markets and keep exploring.", "Le lien est peut-être obsolète. Retournez aux marchés et continuez à explorer.", "ربما الرابط قديم. عُد إلى الأسواق وواصل الاستكشاف."))}</p>
        <div className="mt-6 flex justify-center"><ButtonLink href="/markets" arrow>{t(L("Go to markets", "Aller aux marchés", "إلى الأسواق"))}</ButtonLink></div>
      </div>
    </main>
  );
}
