// Lightweight, dependency-free i18n.
// Why not next-intl? Locale lives in a cookie (no URL prefix), copy is colocated with each
// page as `L(en, fr, ar)` triples, and the same `Tx` objects work in server and client
// components. Migrating to next-intl later is mechanical (see MAINTENANCE.md).

export const LOCALES = ["en", "fr", "ar"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_COOKIE = "mmt_locale";
export const THEME_COOKIE = "mmt_theme";

export type Tx = Record<Locale, string>;
export const L = (en: string, fr: string, ar: string): Tx => ({ en, fr, ar });
export const tx = (t: Tx | undefined, l: Locale): string => (t ? t[l] || t.en : "");
export const isRtl = (l: Locale) => l === "ar";
export const isLocale = (v: unknown): v is Locale => typeof v === "string" && (LOCALES as readonly string[]).includes(v);

export const LOCALE_META: Record<Locale, { label: string; short: string; tag: string }> = {
  en: { label: "English", short: "EN", tag: "en-GB" },
  fr: { label: "Français", short: "FR", tag: "fr-FR" },
  ar: { label: "العربية", short: "ع", tag: "ar-MA" },
};

export function fmtDate(iso: string | Date, l: Locale, opts: Intl.DateTimeFormatOptions = {}) {
  const d = typeof iso === "string" ? new Date(iso) : iso;
  return new Intl.DateTimeFormat(LOCALE_META[l].tag, { timeZone: "Africa/Casablanca", ...opts }).format(d);
}
export const fmtTime = (iso: string | Date, l: Locale) => fmtDate(iso, l, { hour: "2-digit", minute: "2-digit", hour12: false });
export const fmtDay = (iso: string | Date, l: Locale) => fmtDate(iso, l, { weekday: "short", day: "numeric", month: "short" });
export const fmtNum = (n: number, l: Locale, o: Intl.NumberFormatOptions = {}) => new Intl.NumberFormat(LOCALE_META[l].tag, o).format(n);
