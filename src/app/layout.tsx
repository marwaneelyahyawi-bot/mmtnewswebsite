import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { cookies } from "next/headers";
import { MotionConfig } from "framer-motion";
import "@fontsource-variable/inter";
import "@fontsource-variable/cormorant-garamond";
import "@fontsource-variable/noto-naskh-arabic";
import "@fontsource/ibm-plex-sans-arabic/400.css";
import "@fontsource/ibm-plex-sans-arabic/500.css";
import "@fontsource/ibm-plex-sans-arabic/600.css";
import "@fontsource/ibm-plex-sans-arabic/700.css";
import "./globals.css";
import { LocaleProvider } from "@/i18n/client";
import { getLocale, getTheme } from "@/i18n/server";
import { isRtl } from "@/i18n";
import { IntroSplash } from "@/components/brand/IntroSplash";
import { SITE } from "@/config/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "MMT Fundamentals · Fundamental analysis, explained", template: "%s · MMT Fundamentals" },
  description: "What do the fundamentals say about gold, forex, oil and indices? Economic data, central banks and AI explanations in Arabic, French and English, by Moroccan Money Tree.",
  openGraph: { title: "MMT Fundamentals", description: "Fundamental analysis, explained in Arabic, French and English.", type: "website" },
};
export const viewport: Viewport = { themeColor: "#10291F", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const [locale, theme, jar] = await Promise.all([getLocale(), getTheme(), cookies()]);
  return (
    <html lang={locale} dir={isRtl(locale) ? "rtl" : "ltr"} data-theme={theme} suppressHydrationWarning>
      <body className="min-h-dvh">
        <MotionConfig reducedMotion="user">
          <LocaleProvider locale={locale}>
            <IntroSplash skip={jar.has("mmt_intro")} />
            {children}
          </LocaleProvider>
        </MotionConfig>
      </body>
    </html>
  );
}
