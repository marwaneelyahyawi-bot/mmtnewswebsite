"use client";
import { createContext, useContext, type ReactNode } from "react";
import { DEFAULT_LOCALE, tx, type Locale, type Tx } from "./index";

const Ctx = createContext<Locale>(DEFAULT_LOCALE);

export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <Ctx.Provider value={locale}>{children}</Ctx.Provider>;
}
export const useLocale = () => useContext(Ctx);
export function useT() {
  const locale = useContext(Ctx);
  return { locale, t: (x: Tx | undefined) => tx(x, locale), rtl: locale === "ar" };
}
