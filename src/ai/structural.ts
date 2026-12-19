// Deterministic, fully educational impact explanation built from the platform's own registries.
// Used when no LLM is configured, and as a grounded baseline otherwise. Contains no market data.
import { getIndicator } from "@/config/indicators";
import { DRIVERS, getMarket } from "@/config/markets";
import { tx, type Locale } from "@/i18n";

const H = {
  measures: { en: "What it measures", fr: "Ce qu'il mesure", ar: "ماذا يقيس" },
  cares: { en: "Why this market cares", fr: "Pourquoi ce marché s'y intéresse", ar: "لماذا يهتم هذا السوق" },
  read: { en: "How a surprise is usually read", fr: "Comment on lit une surprise", ar: "كيف تُقرأ المفاجأة عادةً" },
  watch: { en: "What to watch alongside", fr: "À surveiller en parallèle", ar: "ما يُراقب إلى جانبه" },
  none: { en: "This indicator is not one of the main drivers listed for this market; its effect is usually indirect, through growth and rate expectations.", fr: "Cet indicateur n'est pas un moteur principal de ce marché ; son effet passe en général par la croissance et les anticipations de taux.", ar: "هذا المؤشر ليس من المحركات الرئيسية لهذا السوق؛ وأثره غالبًا غير مباشر عبر النمو وتوقعات الفائدة." },
} as const;

export function structuralImpact(marketSlug: string, indicatorId: string, l: Locale): string | null {
  const m = getMarket(marketSlug), i = getIndicator(indicatorId);
  if (!m || !i) return null;
  const lens = m.drivers.filter(([id]) => DRIVERS[id].indicators.includes(indicatorId)).map(([id, why]) => `- **${tx(DRIVERS[id].title, l)}**: ${tx(why, l)}`);
  const others = m.indicators.filter((x) => x !== indicatorId).map((x) => getIndicator(x)?.short).filter(Boolean).join(", ");
  return [
    `### ${H.measures[l]}\n${tx(i.simple, l)} ${tx(i.detail, l)}`,
    `### ${H.cares[l]}\n${lens.length ? lens.join("\n") : H.none[l]}`,
    `### ${H.read[l]}\n${tx(i.reading, l)}`,
    `### ${H.watch[l]}\n${others || "—"}`,
  ].join("\n\n");
}
