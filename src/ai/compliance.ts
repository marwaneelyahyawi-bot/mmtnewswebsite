// Content-rule enforcement for every AI answer (runtime guard + evaluation harness).
// Rules: no trade calls, no "signals" language, educational disclaimer present.
import { DISCLAIMER_SHORT } from "@/config/site";
import { tx, type Locale } from "@/i18n";

const BANNED: RegExp[] = [
  /\bsignals?\b/i, /\bsignaux\b/i, /إشارات\s*(?:التداول|الشراء|البيع)|اشارات\s*(?:التداول|الشراء|البيع)/,
  /\b(?:buy|sell|go long|go short)\s+(?:now|here|at|this|the dip|it)\b/i,
  /\byou should\s+(?:buy|sell|enter|go long|go short|short)\b/i,
  /\bi\s+(?:recommend|suggest)\s+(?:buying|selling|going long|going short|entering)\b/i,
  /\b(?:take[- ]profit|stop[- ]loss)\s*(?:at|:|level|of)\b/i, /\bentry\s+(?:price|zone|point)\s*(?:at|:)/i,
  /\b(?:achetez|vendez)\b/i, /\bje (?:vous )?recommande (?:d'acheter|de vendre|l'achat|la vente)/i, /\bvous devriez (?:acheter|vendre)\b/i,
  /(?:^|\s)(?:اشترِ|اشتر|بِع)\s/, /أنصحك\s*(?:ب)?(?:الشراء|البيع)/, /(?:وقف الخسارة|جني الأرباح)\s*(?:عند|:)/,
  /\b(?:order block|fair value gap|liquidity sweep|smart money)\b/i, // ICT / SMC jargon is out of scope
];

export function findViolations(text: string): string[] {
  return BANNED.filter((r) => r.test(text)).map((r) => r.source);
}
export const hasDisclaimer = (text: string) => (["en", "fr", "ar"] as Locale[]).some((l) => text.includes(tx(DISCLAIMER_SHORT, l)));

const REFUSAL = {
  en: "I can't phrase this as a trade instruction, because MMT Fundamentals is for understanding, not for trade calls. Here is what I can do: explain which fundamentals matter for this market and how they connect.",
  fr: "Je ne peux pas formuler cela comme une instruction de trading : MMT Fundamentals sert à comprendre, pas à donner des ordres. Je peux expliquer quels fondamentaux comptent pour ce marché et comment ils s'articulent.",
  ar: "لا أستطيع صياغة هذا كتعليمات تداول، فمنصة MMT Fundamentals للفهم لا لإعطاء أوامر. يمكنني أن أشرح أي الأساسيات تهم هذا السوق وكيف ترتبط ببعضها.",
} as const;

/** Final guard: replaces non-compliant answers and always appends the educational disclaimer. */
export function enforce(text: string, locale: Locale): { text: string; violated: boolean } {
  let out = text.trim();
  const violated = findViolations(out).length > 0;
  if (violated) out = REFUSAL[locale];
  if (!hasDisclaimer(out)) out += `\n\n_${tx(DISCLAIMER_SHORT, locale)}_`;
  return { text: out, violated };
}
