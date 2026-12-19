"use client";
import { motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import { useRef, useState } from "react";
import { L } from "@/i18n";
import { useT } from "@/i18n/client";
import { cn } from "@/lib/utils";

const STEPS = [
  { k: "01", h: L("Economists make a forecast", "Les économistes font une prévision", "الاقتصاديون يضعون توقعًا"), b: L("Before any release (inflation, jobs, growth) analysts publish what they expect. That consensus is already reflected in prices.", "Avant chaque publication (inflation, emploi, croissance), les analystes publient leurs attentes. Ce consensus est déjà intégré dans les prix.", "قبل كل إصدار (التضخم، الوظائف، النمو) ينشر المحللون توقعاتهم. هذا الإجماع منعكس أصلًا في الأسعار.") },
  { k: "02", h: L("The real number is published", "Le chiffre réel est publié", "يُنشر الرقم الفعلي"), b: L("At a scheduled minute, the statistics office releases the actual figure, alongside the previous one.", "À l'heure prévue, l'institut statistique publie le chiffre réel, avec le précédent.", "في دقيقة محددة سلفًا، يصدر مكتب الإحصاء الرقم الفعلي إلى جانب السابق.") },
  { k: "03", h: L("The gap is the surprise", "L'écart est la surprise", "الفارق هو المفاجأة"), b: L("Markets rarely react to the number itself. They react to the difference between Actual and Forecast: the surprise.", "Les marchés réagissent rarement au chiffre lui-même, mais à l'écart entre Réel et Prévision : la surprise.", "نادرًا ما تتفاعل الأسواق مع الرقم نفسه، بل مع الفارق بين الفعلي والمتوقع: المفاجأة.") },
  { k: "04", h: L("Rate expectations are repriced", "Les anticipations de taux sont réévaluées", "تُعاد تسعير توقعات الفائدة"), b: L("A surprise changes what traders think central banks will do next. Interest-rate expectations are the bridge between data and prices.", "Une surprise change ce que les opérateurs pensent que les banques centrales feront. Les anticipations de taux relient données et prix.", "تغيّر المفاجأة ما يعتقده المتداولون عن خطوة البنوك المركزية القادمة. توقعات الفائدة هي الجسر بين البيانات والأسعار.") },
  { k: "05", h: L("Currencies, gold and indices respond", "Devises, or et indices réagissent", "العملات والذهب والمؤشرات تستجيب"), b: L("Each market has its own sensitivities. MMT Fundamentals maps them for you, market by market.", "Chaque marché a ses propres sensibilités. MMT Fundamentals les cartographie pour vous, marché par marché.", "لكل سوق حساسياته. يرسمها لك MMT Fundamentals سوقًا بسوق.") },
];

export function ReleaseStory() {
  const { t } = useT();
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 65%", "end 60%"] });
  const scaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);
  useMotionValueEvent(scrollYProgress, "change", (v) => setActive(Math.max(0, Math.min(STEPS.length - 1, Math.floor(v * STEPS.length * 0.999)))));
  return (
    <div ref={ref} className="relative mx-auto max-w-3xl ps-14 sm:ps-20">
      <div className="absolute inset-y-2 start-5 w-px bg-line sm:start-8"><motion.div style={{ scaleY, transformOrigin: "top" }} className="h-full w-px bg-gold" /></div>
      <ol className="space-y-16">
        {STEPS.map((s, i) => (
          <li key={s.k} className={cn("relative transition-opacity duration-500", i > active ? "opacity-40" : "opacity-100")}>
            <span className={cn("absolute -start-14 top-0 grid size-10 place-items-center rounded-full border text-xs font-semibold transition-colors duration-500 sm:-start-20 sm:size-14 sm:text-sm", i <= active ? "border-gold bg-gold text-on-gold" : "border-line bg-surface text-faint")}>{s.k}</span>
            <h3 className="font-display text-2xl font-semibold sm:text-3xl">{t(s.h)}</h3>
            <p className="mt-2 max-w-xl leading-relaxed text-muted">{t(s.b)}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
