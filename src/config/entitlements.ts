// ONE entitlements config. Used by: UI (locks, pricing), API routes (guards), AI layer (routing + limits).
// To change what a plan includes, edit ONLY this file.
import { L, type Tx } from "@/i18n";

export type PlanId = "free" | "pro" | "premium";
export const PLAN_ORDER: PlanId[] = ["free", "pro", "premium"];
export const planRank = (p: PlanId) => PLAN_ORDER.indexOf(p);

export type FeatureId =
  // Free
  | "calendar_today" | "indicators_basic" | "actual_vs_forecast" | "news_basic" | "ai_basic" | "impact_basic"
  // Pro
  | "calendar_full" | "ai_advanced" | "ai_unlimited" | "historical" | "sentiment" | "impact_assets" | "central_banks"
  | "rate_expectations" | "surprise" | "reports" | "alerts" | "multi_country" | "news_scenarios" | "strength" | "week_ahead"
  // Premium
  | "macro" | "correlation" | "simulator" | "reaction" | "institutional" | "patterns" | "news_realtime" | "interconnection"
  | "cb_forecast" | "briefing" | "dashboards" | "priority_ai" | "api" | "risk";

export interface FeatureDef {
  plan: PlanId; // minimum plan
  name: Tx;
  blurb: Tx;
  href?: string; // page that delivers it
}

export const FEATURES: Record<FeatureId, FeatureDef> = {
  calendar_today: { plan: "free", name: L("Economic calendar (today)", "Calendrier économique (aujourd'hui)", "التقويم الاقتصادي (اليوم)"), blurb: L("Every release scheduled today, with importance and countdown.", "Toutes les publications du jour, avec importance et compte à rebours.", "كل إصدارات اليوم مع الأهمية والعدّ التنازلي."), href: "/calendar" },
  indicators_basic: { plan: "free", name: L("Indicator explanations", "Explications des indicateurs", "شرح المؤشرات"), blurb: L("Plain-language guides to CPI, NFP, GDP and more.", "Des guides clairs sur l'IPC, le NFP, le PIB et plus.", "أدلة مبسطة لمؤشرات التضخم والوظائف والناتج المحلي وغيرها."), href: "/indicators" },
  actual_vs_forecast: { plan: "free", name: L("Actual vs Forecast vs Previous", "Réel vs Prévision vs Précédent", "الفعلي مقابل المتوقع مقابل السابق"), blurb: L("See how each release compares with expectations.", "Comparez chaque publication aux attentes.", "قارن كل إصدار بالتوقعات."), href: "/calendar" },
  news_basic: { plan: "free", name: L("Basic news summaries", "Résumés d'actualités", "ملخصات الأخبار الأساسية"), blurb: L("Short, neutral summaries of market-relevant news.", "Résumés courts et neutres de l'actualité des marchés.", "ملخصات قصيرة ومحايدة لأخبار الأسواق."), href: "/news" },
  ai_basic: { plan: "free", name: L("AI assistant (3 questions/day)", "Assistant IA (3 questions/jour)", "المساعد الذكي (3 أسئلة يوميًا)"), blurb: L("Ask how fundamentals connect, in your language.", "Demandez comment les fondamentaux s'articulent, dans votre langue.", "اسأل كيف ترتبط الأساسيات، بلغتك."), href: "/assistant" },
  impact_basic: { plan: "free", name: L("One market-impact analysis per day", "Une analyse d'impact par jour", "تحليل أثر واحد يوميًا"), blurb: L("Understand how one release may influence one market.", "Comprenez l'influence d'une publication sur un marché.", "افهم كيف قد يؤثر إصدار ما على سوق ما."), href: "/impact" },

  calendar_full: { plan: "pro", name: L("Full economic calendar", "Calendrier économique complet", "التقويم الاقتصادي الكامل"), blurb: L("Browse any week, filter by country and importance.", "Parcourez n'importe quelle semaine, filtrez par pays et importance.", "تصفح أي أسبوع وصفِّ حسب الدولة والأهمية."), href: "/calendar" },
  ai_advanced: { plan: "pro", name: L("Advanced AI fundamental analysis", "Analyse fondamentale IA avancée", "تحليل أساسي متقدم بالذكاء الاصطناعي"), blurb: L("Deeper reasoning from our strongest model.", "Un raisonnement approfondi par notre modèle le plus puissant.", "استدلال أعمق من أقوى نماذجنا."), href: "/assistant" },
  ai_unlimited: { plan: "pro", name: L("Unlimited AI questions", "Questions IA illimitées", "أسئلة غير محدودة للمساعد"), blurb: L("No daily cap on the assistant.", "Aucune limite quotidienne sur l'assistant.", "بلا حد يومي على المساعد."), href: "/assistant" },
  historical: { plan: "pro", name: L("Historical data", "Données historiques", "البيانات التاريخية"), blurb: L("Indicator history by country, with CSV export.", "Historique des indicateurs par pays, export CSV.", "تاريخ المؤشرات لكل دولة مع تصدير CSV."), href: "/historical" },
  sentiment: { plan: "pro", name: L("Market sentiment", "Sentiment de marché", "معنويات السوق"), blurb: L("A reading of how the market mood is leaning.", "Une lecture de l'humeur du marché.", "قراءة لاتجاه مزاج السوق."), href: "/sentiment" },
  impact_assets: { plan: "pro", name: L("Gold / Forex / Indices impact analysis", "Impact sur l'or, le Forex et les indices", "تحليل الأثر على الذهب والفوركس والمؤشرات"), blurb: L("Unlimited impact analyses across asset classes.", "Analyses d'impact illimitées sur toutes les classes d'actifs.", "تحليلات أثر غير محدودة عبر الأصول."), href: "/impact" },
  central_banks: { plan: "pro", name: L("Central banks analysis", "Analyse des banques centrales", "تحليل البنوك المركزية"), blurb: L("Rates, stance and what each bank is watching.", "Taux, orientation et priorités de chaque banque.", "الفائدة والتوجه وما يراقبه كل بنك."), href: "/central-banks" },
  rate_expectations: { plan: "pro", name: L("Interest-rate expectations", "Anticipations de taux", "توقعات أسعار الفائدة"), blurb: L("What markets price for the next meetings.", "Ce que les marchés anticipent pour les prochaines réunions.", "ما تسعّره الأسواق للاجتماعات القادمة."), href: "/rate-expectations" },
  surprise: { plan: "pro", name: L("Economic surprise analysis", "Analyse des surprises économiques", "تحليل المفاجآت الاقتصادية"), blurb: L("Are data beating or missing expectations?", "Les données battent-elles ou déçoivent-elles les attentes ?", "هل البيانات تتجاوز التوقعات أم تخيّبها؟"), href: "/economic-surprise" },
  reports: { plan: "pro", name: L("Daily & weekly AI reports", "Rapports IA quotidiens et hebdomadaires", "تقارير يومية وأسبوعية بالذكاء الاصطناعي"), blurb: L("A clear read of the day and the week ahead.", "Une lecture claire du jour et de la semaine à venir.", "قراءة واضحة لليوم والأسبوع القادم."), href: "/reports" },
  alerts: { plan: "pro", name: L("Custom alerts", "Alertes personnalisées", "تنبيهات مخصصة"), blurb: L("Be reminded before the releases you care about.", "Soyez prévenu avant les publications qui comptent.", "تذكير قبل الإصدارات التي تهمك."), href: "/alerts" },
  multi_country: { plan: "pro", name: L("Multi-country analysis", "Analyse multi-pays", "تحليل متعدد الدول"), blurb: L("Compare economies side by side.", "Comparez les économies côte à côte.", "قارن الاقتصادات جنبًا إلى جنب."), href: "/multi-country" },
  news_scenarios: { plan: "pro", name: L("News impact scenarios", "Scénarios d'impact des actualités", "سيناريوهات أثر الأخبار"), blurb: L("How a headline could play out, step by step.", "Comment une actualité pourrait se dérouler, étape par étape.", "كيف قد يتطور خبر ما خطوة بخطوة."), href: "/scenarios" },
  strength: { plan: "pro", name: L("Currency Strength Scorecard", "Tableau de force des devises", "لوحة قوة العملات"), blurb: L("A fundamentals radar for every major currency.", "Un radar fondamental pour chaque devise majeure.", "رادار أساسي لكل عملة رئيسية."), href: "/strength" },
  week_ahead: { plan: "pro", name: L("Week-Ahead Planner", "Planificateur de la semaine", "مخطط الأسبوع القادم"), blurb: L("Your week of releases, organised day by day.", "Votre semaine de publications, jour par jour.", "أسبوعك من الإصدارات منظمًا يومًا بيوم."), href: "/week-ahead" },

  macro: { plan: "premium", name: L("Advanced macro analysis", "Analyse macro avancée", "تحليل الاقتصاد الكلي المتقدم"), blurb: L("A global macro dashboard across regions.", "Un tableau de bord macro mondial par région.", "لوحة اقتصاد كلي عالمية حسب المنطقة."), href: "/macro" },
  correlation: { plan: "premium", name: L("Multi-asset correlation", "Corrélation multi-actifs", "الارتباط بين الأصول"), blurb: L("See how markets move relative to each other.", "Voyez comment les marchés évoluent les uns par rapport aux autres.", "شاهد كيف تتحرك الأسواق مقارنةً ببعضها."), href: "/correlation" },
  simulator: { plan: "premium", name: L("AI scenario simulation", "Simulation de scénarios IA", "محاكاة السيناريوهات بالذكاء الاصطناعي"), blurb: L("Best, base and worst case paths for any event.", "Scénarios favorable, central et défavorable pour tout événement.", "مسارات أفضل وأساسي وأسوأ لأي حدث."), href: "/simulator" },
  reaction: { plan: "premium", name: L("Market reaction prediction", "Prévision de réaction des marchés", "توقع ردّ فعل السوق"), blurb: L("How markets have typically reacted to similar surprises.", "Comment les marchés ont réagi à des surprises similaires.", "كيف تفاعلت الأسواق عادةً مع مفاجآت مشابهة."), href: "/reaction" },
  institutional: { plan: "premium", name: L("Institutional-style reports", "Rapports de style institutionnel", "تقارير بأسلوب مؤسسي"), blurb: L("Long-form research with structure and sourcing.", "Recherche approfondie, structurée et sourcée.", "أبحاث مطوّلة منظمة وموثّقة."), href: "/institutional-reports" },
  patterns: { plan: "premium", name: L("Historical pattern recognition", "Reconnaissance de schémas historiques", "التعرّف على الأنماط التاريخية"), blurb: L("Recurring macro patterns and how they resolved.", "Schémas macro récurrents et leur dénouement.", "أنماط كلية متكررة وكيف انتهت."), href: "/patterns" },
  news_realtime: { plan: "premium", name: L("Real-time news impact", "Impact des actualités en temps réel", "أثر الأخبار الفوري"), blurb: L("Instant AI read of what a headline may mean.", "Lecture IA instantanée de la portée d'un titre.", "قراءة فورية لما قد يعنيه خبر ما."), href: "/news" },
  interconnection: { plan: "premium", name: L("Global interconnection map", "Carte des interconnexions mondiales", "خريطة الترابط العالمي"), blurb: L("How drivers transmit across the global economy.", "Comment les facteurs se transmettent dans l'économie mondiale.", "كيف تنتقل المحركات عبر الاقتصاد العالمي."), href: "/interconnection" },
  cb_forecast: { plan: "premium", name: L("Central bank policy forecasting", "Prévision de politique monétaire", "توقع سياسات البنوك المركزية"), blurb: L("The expected policy path, meeting by meeting.", "La trajectoire attendue, réunion après réunion.", "المسار المتوقع للسياسة اجتماعًا باجتماع."), href: "/rate-expectations" },
  briefing: { plan: "premium", name: L("Personalised AI briefing", "Briefing IA personnalisé", "إحاطة شخصية بالذكاء الاصطناعي"), blurb: L("A briefing built around your watched markets.", "Un briefing construit autour de vos marchés suivis.", "إحاطة مبنية على الأسواق التي تتابعها."), href: "/briefing" },
  dashboards: { plan: "premium", name: L("Unlimited custom dashboards", "Tableaux de bord illimités", "لوحات مخصصة غير محدودة"), blurb: L("Compose your own views from every widget.", "Composez vos vues avec tous les widgets.", "ركّب لوحاتك من كل العناصر."), href: "/dashboards" },
  priority_ai: { plan: "premium", name: L("Priority AI processing", "Traitement IA prioritaire", "أولوية معالجة الذكاء الاصطناعي"), blurb: L("Your requests go to the front of the queue.", "Vos requêtes passent en premier.", "طلباتك في مقدمة الطابور."), href: "/assistant" },
  api: { plan: "premium", name: L("API access", "Accès API", "الوصول عبر API"), blurb: L("Pull markets and calendar data into your own tools.", "Intégrez marchés et calendrier à vos propres outils.", "اسحب بيانات الأسواق والتقويم إلى أدواتك."), href: "/api-access" },
  risk: { plan: "premium", name: L("Risk & volatility assessment", "Évaluation du risque et de la volatilité", "تقييم المخاطر والتقلب"), blurb: L("Where event risk is concentrated.", "Où se concentre le risque événementiel.", "أين يتركز خطر الأحداث."), href: "/macro" },
};

export interface PlanLimits {
  aiChatPerDay: number | null; // null = unlimited
  impactPerDay: number | null;
  alerts: number;
  dashboards: number | null;
  apiPerDay: number;
}

export const LIMITS: Record<PlanId, PlanLimits> = {
  free: { aiChatPerDay: 3, impactPerDay: 1, alerts: 0, dashboards: 0, apiPerDay: 0 },
  pro: { aiChatPerDay: null, impactPerDay: null, alerts: 25, dashboards: 0, apiPerDay: 0 },
  premium: { aiChatPerDay: null, impactPerDay: null, alerts: 100, dashboards: null, apiPerDay: 2000 },
};

export interface PlanMeta {
  id: PlanId;
  priceUsd: number;
  name: Tx;
  tagline: Tx;
}
export const PLANS: Record<PlanId, PlanMeta> = {
  free: { id: "free", priceUsd: 0, name: L("Free", "Gratuit", "مجاني"), tagline: L("Real fundamentals, every day. Start understanding.", "De vrais fondamentaux, chaque jour. Commencez à comprendre.", "أساسيات حقيقية كل يوم. ابدأ بالفهم.") },
  pro: { id: "pro", priceUsd: 19.99, name: L("Pro", "Pro", "برو"), tagline: L("Advanced economic analysis for serious learners.", "Analyse économique avancée pour apprenants sérieux.", "تحليل اقتصادي متقدم للمتعلمين الجادين.") },
  premium: { id: "premium", priceUsd: 49.99, name: L("Premium", "Premium", "بريميوم"), tagline: L("The global economy, cross-market links and scenario building.", "L'économie mondiale, les liens entre marchés et la construction de scénarios.", "الاقتصاد العالمي والروابط بين الأسواق وبناء السيناريوهات.") },
};

export const featuresOf = (plan: PlanId) => (Object.keys(FEATURES) as FeatureId[]).filter((f) => FEATURES[f].plan === plan);
export const can = (plan: PlanId, feature: FeatureId) => planRank(plan) >= planRank(FEATURES[feature].plan);
export const requiredPlan = (feature: FeatureId) => FEATURES[feature].plan;
export const isPlan = (v: unknown): v is PlanId => v === "free" || v === "pro" || v === "premium";
