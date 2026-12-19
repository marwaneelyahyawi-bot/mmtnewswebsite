import type { Metadata } from "next";
import { LearningPath, type Level } from "@/components/learn/LearningPath";
import { PageHeader } from "@/components/ui/primitives";
import { SITE } from "@/config/site";
import { L } from "@/i18n";
import { getT } from "@/i18n/server";

export const metadata: Metadata = { title: "Learning path" };

const LEVELS: Level[] = [
  { id: "l1", title: L("First steps", "Premiers pas", "الخطوات الأولى"), goal: L("Understand what fundamentals are and why markets care.", "Comprendre ce que sont les fondamentaux et pourquoi les marchés s'y intéressent.", "افهم ما هي الأساسيات ولماذا تهتم بها الأسواق."), modules: [
    { id: "m1", title: L("What drives a market?", "Qu'est-ce qui fait bouger un marché ?", "ما الذي يحرّك السوق؟"), desc: L("Open any market and read its key drivers.", "Ouvrez un marché et lisez ses moteurs.", "افتح أي سوق واقرأ محركاته."), href: "/markets/eur-usd" },
    { id: "m2", title: L("Inflation in plain words", "L'inflation en mots simples", "التضخم بكلمات بسيطة"), desc: L("CPI explained, with the beginner switch on.", "L'IPC expliqué, avec le mode débutant.", "شرح مؤشر أسعار المستهلك مع وضع المبتدئ."), href: "/indicators/cpi" },
    { id: "m3", title: L("Speak the language", "Parler le langage", "تحدث اللغة"), desc: L("Hawkish, dovish, yield: the essential words.", "Restrictif, accommodant, rendement : les mots essentiels.", "متشدد، ميّال للتيسير، عائد: الكلمات الأساسية."), href: "/glossary" },
  ] },
  { id: "l2", title: L("Reading the data", "Lire les données", "قراءة البيانات"), goal: L("Compare Actual, Forecast and Previous like a pro.", "Comparer Réel, Prévision et Précédent comme un pro.", "قارن الفعلي والمتوقع والسابق باحتراف."), modules: [
    { id: "m4", title: L("The economic calendar", "Le calendrier économique", "التقويم الاقتصادي"), desc: L("Importance, countdowns and surprises.", "Importance, comptes à rebours et surprises.", "الأهمية والعدّ التنازلي والمفاجآت."), href: "/calendar" },
    { id: "m5", title: L("Jobs data: NFP", "Données d'emploi : NFP", "بيانات الوظائف: NFP"), desc: L("Why one Friday matters so much.", "Pourquoi un vendredi compte autant.", "لماذا تهم جمعة واحدة إلى هذا الحد."), href: "/indicators/nfp" },
    { id: "m6", title: L("Growth: GDP", "Croissance : PIB", "النمو: الناتج المحلي"), desc: L("The broadest scorecard of the economy.", "Le tableau de bord le plus large de l'économie.", "أوسع مقياس للاقتصاد."), href: "/indicators/gdp" },
  ] },
  { id: "l3", title: L("Central banks & rates", "Banques centrales et taux", "البنوك المركزية والفائدة"), goal: L("See why interest rates are the price behind everything.", "Voir pourquoi le taux d'intérêt est le prix derrière tout.", "اعرف لماذا سعر الفائدة هو السعر خلف كل شيء."), modules: [
    { id: "m7", title: L("Rate decisions", "Décisions de taux", "قرارات الفائدة"), desc: L("The FOMC and its peers.", "Le FOMC et ses homologues.", "الفيدرالي ونظراؤه."), href: "/indicators/rate_decision" },
    { id: "m8", title: L("Central bank stances", "Positions des banques centrales", "مواقف البنوك المركزية"), desc: L("Hawkish to dovish, bank by bank.", "De restrictif à accommodant, banque par banque.", "من المتشدد إلى الميّال للتيسير بنكًا بنكًا."), href: "/central-banks", plan: "pro" },
    { id: "m9", title: L("What markets expect", "Ce que les marchés anticipent", "ما تتوقعه الأسواق"), desc: L("Reading rate-expectation probabilities.", "Lire les probabilités d'anticipation de taux.", "قراءة احتمالات توقعات الفائدة."), href: "/rate-expectations", plan: "pro" },
  ] },
  { id: "l4", title: L("Connecting markets", "Relier les marchés", "ربط الأسواق"), goal: L("Follow the chain from data to gold, currencies and equities.", "Suivre la chaîne des données vers l'or, les devises et les actions.", "تتبّع السلسلة من البيانات إلى الذهب والعملات والأسهم."), modules: [
    { id: "m10", title: L("Gold and the dollar", "L'or et le dollar", "الذهب والدولار"), desc: L("Real yields, the dollar and safe-haven demand.", "Rendements réels, dollar et demande refuge.", "العوائد الحقيقية والدولار والطلب على الملاذ."), href: "/markets/xau-usd" },
    { id: "m11", title: L("The interconnection map", "La carte des interconnexions", "خريطة الترابط"), desc: L("Everything is linked: explore how.", "Tout est lié : explorez comment.", "كل شيء مترابط: استكشف كيف."), href: "/interconnection", plan: "premium" },
  ] },
  { id: "l5", title: L("Scenario thinking", "Penser en scénarios", "التفكير بالسيناريوهات"), goal: L("Think in possibilities, not predictions.", "Penser en possibilités, pas en prédictions.", "فكّر بالاحتمالات لا بالتنبؤات."), modules: [
    { id: "m12", title: L("Ask the assistant", "Interroger l'assistant", "اسأل المساعد"), desc: L("Turn curiosity into understanding.", "Transformez la curiosité en compréhension.", "حوّل الفضول إلى فهم."), href: "/assistant" },
    { id: "m13", title: L("Best, base and worst case", "Scénarios favorable, central, défavorable", "الأفضل والأساسي والأسوأ"), desc: L("Build scenarios around a single event.", "Construisez des scénarios autour d'un événement.", "ابنِ سيناريوهات حول حدث واحد."), href: "/simulator", plan: "premium" },
  ] },
];

export default async function LearnPage() {
  const { t } = await getT();
  return (
    <>
      <PageHeader eyebrow={t(L("Learn", "Apprendre", "تعلّم"))} title={t(L("Your learning path", "Votre parcours d'apprentissage", "مسار تعلّمك"))} desc={t(L("Five levels from first concepts to scenario thinking. Tick modules off as you go; progress is saved in your browser.", "Cinq niveaux, des premiers concepts à la pensée par scénarios. Cochez les modules au fur et à mesure ; la progression est enregistrée dans votre navigateur.", "خمسة مستويات من المفاهيم الأولى إلى التفكير بالسيناريوهات. علّم الوحدات أثناء تقدمك؛ ويُحفظ التقدم في متصفحك."))} />
      <LearningPath levels={LEVELS} academyUrl={SITE.academyUrl} />
    </>
  );
}
