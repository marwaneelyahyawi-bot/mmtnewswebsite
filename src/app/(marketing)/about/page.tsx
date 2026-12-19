import type { Metadata } from "next";
import { Reveal } from "@/components/motion";
import { ButtonLink } from "@/components/ui/primitives";
import { Icon } from "@/components/ui/icons";
import { LogoMark } from "@/components/brand/Logo";
import { L } from "@/i18n";
import { getT } from "@/i18n/server";

export const metadata: Metadata = { title: "About" };

const PRINCIPLES = [
  { icon: "learn", h: L("Understanding over prediction", "Comprendre plutôt que prédire", "الفهم قبل التنبؤ"), b: L("We explain why markets move. We do not tell you what to buy or sell, and we never promise outcomes.", "Nous expliquons pourquoi les marchés bougent. Nous ne vous disons pas quoi acheter ou vendre et ne promettons jamais de résultats.", "نشرح لماذا تتحرك الأسواق. لا نقول لك ماذا تشتري أو تبيع ولا نعد بنتائج.") },
  { icon: "glossary", h: L("Your language, really", "Votre langue, vraiment", "بلغتك فعلًا"), b: L("Arabic with a fully mirrored layout, French and English, with plain-language explanations for beginners.", "Arabe avec une interface entièrement inversée, français et anglais, avec des explications simples pour les débutants.", "العربية بواجهة معكوسة بالكامل والفرنسية والإنجليزية، مع شروحات بسيطة للمبتدئين.") },
  { icon: "ai", h: L("Honest AI", "Une IA honnête", "ذكاء اصطناعي صادق"), b: L("Our assistant answers from a curated knowledge base, cites its sources and says so when the data is missing, instead of inventing numbers.", "Notre assistant répond à partir d'une base de connaissances sélectionnée, cite ses sources et dit quand les données manquent, au lieu d'inventer des chiffres.", "يجيب مساعدنا من قاعدة معرفة منتقاة، ويذكر مصادره، ويقول صراحةً حين تغيب البيانات بدل اختلاق الأرقام.") },
  { icon: "bank", h: L("Rooted in Morocco", "Ancré au Maroc", "متجذّر في المغرب"), b: L("Made by Moroccan Money Tree for learners in Morocco, Algeria and the diaspora in Europe.", "Conçu par Moroccan Money Tree pour les apprenants du Maroc, d'Algérie et de la diaspora en Europe.", "من إعداد Moroccan Money Tree للمتعلمين في المغرب والجزائر والجالية في أوروبا.") },
];

export default async function About() {
  const { t } = await getT();
  return (
    <div className="mx-auto max-w-[1100px] px-4 py-16 sm:px-8">
      <div className="grid items-center gap-10 md:grid-cols-[1fr_auto]">
        <Reveal>
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-gold">{t(L("About", "À propos", "من نحن"))}</p>
          <h1 className="font-display text-5xl font-semibold leading-[1.1] sm:text-6xl">{t(L("Fundamental analysis, made clear for everyone.", "L'analyse fondamentale, rendue claire pour tous.", "التحليل الأساسي، واضحًا للجميع."))}</h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">{t(L("Moroccan Money Tree is a trading-education brand. MMT Fundamentals is its platform for one purpose: helping you understand what the economy is telling each market, and why.", "Moroccan Money Tree est une marque d'éducation au trading. MMT Fundamentals est sa plateforme avec un seul but : vous aider à comprendre ce que l'économie dit à chaque marché, et pourquoi.", "Moroccan Money Tree علامة لتعليم التداول. و MMT Fundamentals منصتها لغاية واحدة: مساعدتك على فهم ما يقوله الاقتصاد لكل سوق، ولماذا."))}</p>
        </Reveal>
        <Reveal delay={0.1}><LogoMark size={180} /></Reveal>
      </div>
      <div className="mt-16 grid gap-5 sm:grid-cols-2">
        {PRINCIPLES.map((p, i) => (
          <Reveal key={p.h.en} delay={(i % 2) * 0.08}>
            <div className="card card-hover h-full p-7">
              <Icon name={p.icon} className="mb-4 size-5 text-gold" />
              <h2 className="font-display text-2xl font-semibold">{t(p.h)}</h2>
              <p className="mt-2 leading-relaxed text-muted">{t(p.b)}</p>
            </div>
          </Reveal>
        ))}
      </div>
      <div className="mt-14 flex flex-wrap gap-3">
        <ButtonLink href="/register" arrow>{t(L("Create a free account", "Créer un compte gratuit", "أنشئ حسابًا مجانيًا"))}</ButtonLink>
        <ButtonLink href="/legal" variant="outline">{t(L("Read the disclaimer", "Lire l'avertissement", "اقرأ التنبيه"))}</ButtonLink>
      </div>
    </div>
  );
}
