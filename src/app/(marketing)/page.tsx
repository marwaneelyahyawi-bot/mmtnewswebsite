import Link from "next/link";
import { Constellation } from "@/components/landing/Constellation";
import { ReleaseStory } from "@/components/landing/ReleaseStory";
import { Reveal } from "@/components/motion";
import { ButtonLink, Badge } from "@/components/ui/primitives";
import { Icon } from "@/components/ui/icons";
import { FEATURES, PLANS, featuresOf, type PlanId } from "@/config/entitlements";
import { MARKETS } from "@/config/markets";
import { L } from "@/i18n";
import { getT } from "@/i18n/server";
import { ui } from "@/i18n/ui";

const PILLARS = [
  { icon: "markets", h: L("Understand each market", "Comprendre chaque marché", "افهم كل سوق"), b: L("Every market has its own page: what drives it, what central banks are doing, the latest data, and what is coming next.", "Chaque marché a sa page : ses moteurs, l'action des banques centrales, les dernières données et ce qui arrive.", "لكل سوق صفحته: محركاته، ما تفعله البنوك المركزية، آخر البيانات، وما هو قادم.") },
  { icon: "calendar", h: L("See what's coming", "Voir ce qui arrive", "شاهد ما هو قادم"), b: L("An economic calendar with Actual, Forecast and Previous, an impact meter and a live countdown for each release.", "Un calendrier économique avec Réel, Prévision et Précédent, un indicateur d'impact et un compte à rebours pour chaque publication.", "تقويم اقتصادي بالفعلي والمتوقع والسابق، ومقياس أثر وعدّ تنازلي لكل إصدار.") },
  { icon: "ai", h: L("Ask in your language", "Demander dans votre langue", "اسأل بلغتك"), b: L("An AI assistant that explains how it all connects in Arabic, Darija, French or English, and tells you when it lacks the data.", "Un assistant IA qui explique comment tout s'articule en arabe, darija, français ou anglais, et vous dit quand il manque de données.", "مساعد ذكي يشرح كيف يرتبط كل شيء بالعربية والدارجة والفرنسية والإنجليزية، ويخبرك حين تنقصه البيانات.") },
];
const EXTRAS = [
  { icon: "radar", href: "/strength", h: L("Currency Strength Scorecard", "Tableau de force des devises", "لوحة قوة العملات"), b: L("A fundamentals radar for each major currency: rates, inflation, growth, labour, sentiment, surprises.", "Un radar fondamental par devise majeure : taux, inflation, croissance, emploi, sentiment, surprises.", "رادار أساسي لكل عملة رئيسية: الفائدة والتضخم والنمو والعمل والمعنويات والمفاجآت.") },
  { icon: "impact", href: "/calendar", h: L("Event Impact Meter", "Indicateur d'impact", "مقياس أثر الحدث"), b: L("Every release is rated by importance and counts down to the minute.", "Chaque publication est notée selon son importance, avec un compte à rebours à la minute.", "كل إصدار مصنّف حسب أهميته مع عدّ تنازلي بالدقيقة.") },
  { icon: "learn", href: "/indicators", h: L("“Explain it like I'm new”", "« Expliquez-moi comme à un débutant »", "«اشرحها لي كمبتدئ»"), b: L("One switch on every indicator turns jargon into plain language, and back.", "Un interrupteur sur chaque indicateur transforme le jargon en langage simple, et inversement.", "مفتاح واحد في كل مؤشر يحوّل المصطلحات إلى لغة بسيطة والعكس.") },
  { icon: "week", href: "/week-ahead", h: L("Week-Ahead Planner", "Planificateur de la semaine", "مخطط الأسبوع القادم"), b: L("Your week of releases and central bank meetings, organised day by day.", "Votre semaine de publications et de réunions de banques centrales, jour par jour.", "أسبوعك من الإصدارات واجتماعات البنوك المركزية، يومًا بيوم.") },
  { icon: "glossary", href: "/glossary", h: L("Glossary tooltips everywhere", "Infobulles de glossaire partout", "شروحات المصطلحات في كل مكان"), b: L("Hover any underlined term, such as hawkish or real yield, for a clear definition.", "Survolez un terme souligné, comme restrictif ou rendement réel, pour une définition claire.", "مرّر على أي مصطلح مسطّر مثل متشدد أو عائد حقيقي لتعريف واضح.") },
  { icon: "network", href: "/learn", h: L("Learning Path", "Parcours d'apprentissage", "مسار التعلّم"), b: L("A guided route from first concepts to scenario thinking, linked to MMT's educational content.", "Un parcours guidé des premiers concepts à la pensée par scénarios, relié aux contenus pédagogiques de MMT.", "مسار موجّه من المفاهيم الأولى إلى التفكير بالسيناريوهات، مرتبط بمحتوى MMT التعليمي.") },
];
const FAQ = [
  { q: L("Will it tell me what to trade?", "Va-t-il me dire quoi trader ?", "هل ستخبرني المنصة بما أتداوله؟"), a: L("No. MMT Fundamentals is an understanding tool. It explains what drives markets and what the data says. It never tells you what to buy or sell.", "Non. MMT Fundamentals est un outil de compréhension. Il explique ce qui fait bouger les marchés et ce que disent les données. Il ne vous dit jamais quoi acheter ou vendre.", "لا. MMT Fundamentals أداة للفهم. تشرح ما يحرّك الأسواق وما تقوله البيانات، ولا تخبرك أبدًا بما تشتريه أو تبيعه.") },
  { q: L("Which languages are supported?", "Quelles langues sont disponibles ?", "ما اللغات المدعومة؟"), a: L("Arabic (with a fully mirrored right-to-left layout), French and English. The AI assistant also understands Moroccan Darija.", "Arabe (avec une mise en page entièrement inversée de droite à gauche), français et anglais. L'assistant IA comprend aussi la darija marocaine.", "العربية (بواجهة معكوسة بالكامل من اليمين لليسار) والفرنسية والإنجليزية. ويفهم المساعد الذكي الدارجة المغربية أيضًا.") },
  { q: L("Where does the data come from?", "D'où viennent les données ?", "من أين تأتي البيانات؟"), a: L("From established economic data providers and our own research. When data is unavailable, we say so instead of guessing.", "De fournisseurs de données économiques reconnus et de nos propres recherches. Quand une donnée manque, nous le disons au lieu de deviner.", "من مزوّدي بيانات اقتصادية معروفين وأبحاثنا الخاصة. وحين تغيب البيانات نقول ذلك بدل التخمين.") },
  { q: L("Can I cancel anytime?", "Puis-je annuler à tout moment ?", "هل يمكنني الإلغاء في أي وقت؟"), a: L("Yes. Plans are monthly and you can cancel from your billing page. You keep access until the end of the period you paid for.", "Oui. Les offres sont mensuelles et annulables depuis votre page de facturation. Vous gardez l'accès jusqu'à la fin de la période payée.", "نعم. الباقات شهرية ويمكنك الإلغاء من صفحة الفوترة، وتحتفظ بالوصول حتى نهاية الفترة المدفوعة.") },
];

export default async function Landing() {
  const { t } = await getT();
  const plans: PlanId[] = ["free", "pro", "premium"];
  return (
    <>
      <section className="bg-grain relative overflow-hidden">
        <div className="arabesque absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" aria-hidden />
        <div className="relative mx-auto grid max-w-[1240px] items-center gap-12 px-4 py-16 sm:px-8 lg:grid-cols-[1.1fr_1fr] lg:py-24">
          <div>
            <Badge tone="gold" className="mb-6">{t(L("Fundamental analysis · AR · FR · EN", "Analyse fondamentale · AR · FR · EN", "التحليل الأساسي · عربي · فرنسي · إنجليزي"))}</Badge>
            <h1 className="font-display text-5xl font-semibold leading-[1.05] sm:text-7xl">
              {t(L("What do the", "Que disent les", "ماذا تقول"))} <span className="gold-text">{t(L("fundamentals", "fondamentaux", "الأساسيات"))}</span> {t(L("say?", "?", "؟"))}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">{t(L("Pick a market. See what drives it, what the latest data says, what central banks are doing and what comes next, explained in plain language.", "Choisissez un marché. Voyez ce qui le fait bouger, ce que disent les dernières données, ce que font les banques centrales et ce qui arrive, expliqué simplement.", "اختر سوقًا. شاهد ما يحرّكه، وما تقوله آخر البيانات، وما تفعله البنوك المركزية، وما هو قادم، بشرح بسيط."))}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <ButtonLink href="/register" size="lg" arrow>{t(ui.getStarted)}</ButtonLink>
              <ButtonLink href="/markets" size="lg" variant="outline">{t(L("Explore markets", "Explorer les marchés", "استكشف الأسواق"))}</ButtonLink>
            </div>
            <p className="mt-5 text-xs text-faint">{t(L("Free plan available. No card needed. Educational content, not investment advice.", "Offre gratuite disponible. Sans carte bancaire. Contenu éducatif, pas un conseil en investissement.", "باقة مجانية متاحة. بدون بطاقة. محتوى تعليمي وليس نصيحة استثمارية."))}</p>
          </div>
          <Constellation />
        </div>
        <div className="relative border-y border-line bg-surface/50">
          <div className="mx-auto flex max-w-[1240px] flex-wrap justify-center gap-2 px-4 py-4 sm:px-8">
            {MARKETS.map((m) => <Link key={m.slug} href={`/markets/${m.slug}`} className="rounded-full border border-line px-3.5 py-1.5 text-xs font-medium text-muted transition hover:border-gold/60 hover:bg-gold-soft hover:text-gold">{m.symbol}</Link>)}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1240px] px-4 py-24 sm:px-8">
        <div className="grid gap-5 md:grid-cols-3">
          {PILLARS.map((p, i) => (
            <Reveal key={p.icon} delay={i * 0.08}>
              <div className="card card-hover h-full p-7">
                <div className="mb-5 grid size-12 place-items-center rounded-2xl bg-gold-soft text-gold"><Icon name={p.icon} className="size-5" /></div>
                <h2 className="font-display text-2xl font-semibold">{t(p.h)}</h2>
                <p className="mt-2 leading-relaxed text-muted">{t(p.b)}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="border-y border-line bg-surface/40 py-24">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-8">
          <Reveal className="mx-auto mb-16 max-w-2xl text-center">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-gold">{t(L("A data story", "Une histoire de données", "قصة بيانات"))}</p>
            <h2 className="font-display text-4xl font-semibold sm:text-5xl">{t(L("From a number to a market move", "D'un chiffre à un mouvement de marché", "من رقم إلى حركة في السوق"))}</h2>
            <p className="mt-4 text-muted">{t(L("Scroll to follow what happens, step by step, every time an economic release lands.", "Faites défiler pour suivre, étape par étape, ce qui se passe à chaque publication économique.", "مرّر لتتابع ما يحدث خطوة بخطوة عند كل إصدار اقتصادي."))}</p>
          </Reveal>
          <ReleaseStory />
        </div>
      </section>

      <section className="mx-auto max-w-[1240px] px-4 py-24 sm:px-8">
        <Reveal className="mb-12 max-w-2xl">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-gold">{t(L("Only here", "Uniquement ici", "هنا فقط"))}</p>
          <h2 className="font-display text-4xl font-semibold sm:text-5xl">{t(L("Built to make fundamentals click", "Conçu pour que les fondamentaux deviennent clairs", "مصمم لتصبح الأساسيات واضحة"))}</h2>
        </Reveal>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {EXTRAS.map((e, i) => (
            <Reveal key={e.h.en} delay={(i % 3) * 0.08}>
              <Link href={e.href} className="card card-hover block h-full p-6">
                <Icon name={e.icon} className="mb-4 size-5 text-gold" />
                <h3 className="font-display text-xl font-semibold">{t(e.h)}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{t(e.b)}</p>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="border-y border-line bg-surface/40 py-24">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-8">
          <Reveal className="mb-12 text-center">
            <h2 className="font-display text-4xl font-semibold sm:text-5xl">{t(L("Start free. Grow when you're ready.", "Commencez gratuitement. Évoluez à votre rythme.", "ابدأ مجانًا. وتقدّم حين تكون جاهزًا."))}</h2>
          </Reveal>
          <div className="grid gap-5 md:grid-cols-3">
            {plans.map((p, i) => (
              <Reveal key={p} delay={i * 0.08}>
                <div className={`card h-full p-7 ${p === "pro" ? "border-gold/50 shadow-[0_0_60px_-30px_var(--gold)]" : ""}`}>
                  <h3 className="font-display text-2xl font-semibold">{t(PLANS[p].name)}</h3>
                  <p className="mt-1 text-sm text-muted">{t(PLANS[p].tagline)}</p>
                  <p className="mt-5 font-display text-4xl font-semibold">${PLANS[p].priceUsd}<span className="text-sm font-normal text-faint">{t(ui.perMonth)}</span></p>
                  <ul className="mt-5 space-y-2 text-sm text-muted">
                    {featuresOf(p).slice(0, 4).map((f) => <li key={f} className="flex gap-2"><span className="text-gold">✓</span>{t(FEATURES[f].name)}</li>)}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>
          <div className="mt-10 flex justify-center"><ButtonLink href="/pricing" variant="outline" arrow>{t(L("Compare all features", "Comparer toutes les fonctionnalités", "قارن كل الميزات"))}</ButtonLink></div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-24 sm:px-8">
        <h2 className="mb-8 text-center font-display text-4xl font-semibold">{t(L("Questions, answered", "Vos questions, nos réponses", "أسئلتكم وإجاباتنا"))}</h2>
        <div className="space-y-3">
          {FAQ.map((f) => (
            <details key={f.q.en} className="card group p-5 open:border-gold/40">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">{t(f.q)}<span className="text-gold transition group-open:rotate-45">+</span></summary>
              <p className="mt-3 leading-relaxed text-muted">{t(f.a)}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1240px] px-4 pb-8 sm:px-8">
        <div className="bg-grain card relative overflow-hidden p-10 text-center sm:p-16">
          <h2 className="font-display text-4xl font-semibold sm:text-5xl">{t(L("Understand the market before you move.", "Comprenez le marché avant d'agir.", "افهم السوق قبل أن تتحرك."))}</h2>
          <div className="mt-8 flex justify-center"><ButtonLink href="/register" size="lg" arrow>{t(ui.getStarted)}</ButtonLink></div>
        </div>
      </section>
    </>
  );
}
