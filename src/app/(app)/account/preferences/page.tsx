import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { userPrefs } from "@/db/schema";
import { PrefsForm } from "@/components/account/Forms";
import { Card, PageHeader } from "@/components/ui/primitives";
import { MARKETS } from "@/config/markets";
import { L } from "@/i18n";
import { getLocale, getT, getTheme } from "@/i18n/server";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Preferences" };

export default async function PreferencesPage() {
  const { t } = await getT();
  const v = await getViewer();
  if (!v.user) redirect("/login?next=/account/preferences");
  const [p] = await db.select().from(userPrefs).where(eq(userPrefs.userId, v.user.id)).limit(1);
  return (
    <>
      <PageHeader eyebrow={t(L("Account", "Compte", "الحساب"))} title={t(L("Preferences", "Préférences", "التفضيلات"))} desc={t(L("Language, theme and the markets you watch.", "Langue, thème et marchés que vous suivez.", "اللغة والمظهر والأسواق التي تتابعها."))} />
      <Card className="p-6 sm:p-8"><PrefsForm locale={await getLocale()} theme={await getTheme()} watched={p?.watched ?? []} markets={MARKETS.map((m) => ({ slug: m.slug, symbol: m.symbol }))} /></Card>
    </>
  );
}
