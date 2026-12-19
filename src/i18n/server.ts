import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { DEFAULT_LOCALE, LOCALE_COOKIE, THEME_COOKIE, isLocale, tx, type Locale, type Tx } from "./index";

export const getLocale = cache(async (): Promise<Locale> => {
  const v = (await cookies()).get(LOCALE_COOKIE)?.value;
  return isLocale(v) ? v : DEFAULT_LOCALE;
});

export const getTheme = cache(async (): Promise<"dark" | "light"> => {
  const v = (await cookies()).get(THEME_COOKIE)?.value;
  return v === "light" ? "light" : "dark";
});

/** Server-side translator: `const { t, locale } = await getT(); t(L("a","b","c"))` */
export async function getT() {
  const locale = await getLocale();
  return { locale, t: (x: Tx | undefined) => tx(x, locale) };
}
