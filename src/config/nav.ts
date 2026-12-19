import { L, type Tx } from "@/i18n";
import type { FeatureId } from "./entitlements";

export type NavGroupId = "core" | "pro" | "premium" | "tools" | "account";
export interface NavItem {
  href: string;
  label: Tx;
  icon: string; // key in components/ui/icons.tsx
  feature?: FeatureId; // lock indicator
  group: NavGroupId;
}

export const NAV_GROUPS: Record<NavGroupId, Tx> = {
  core: L("Core", "Essentiel", "الأساسي"),
  pro: L("Pro analysis", "Analyse Pro", "تحليل برو"),
  premium: L("Premium", "Premium", "بريميوم"),
  tools: L("Learn & tools", "Apprendre et outils", "تعلّم وأدوات"),
  account: L("Account", "Compte", "الحساب"),
};

export const NAV: NavItem[] = [
  { group: "core", href: "/markets", label: L("Markets", "Marchés", "الأسواق"), icon: "markets" },
  { group: "core", href: "/calendar", label: L("Economic calendar", "Calendrier économique", "التقويم الاقتصادي"), icon: "calendar" },
  { group: "core", href: "/indicators", label: L("Indicators", "Indicateurs", "المؤشرات"), icon: "indicators" },
  { group: "core", href: "/news", label: L("News summaries", "Résumés d'actualités", "ملخصات الأخبار"), icon: "news" },
  { group: "core", href: "/impact", label: L("Market impact", "Impact sur le marché", "أثر السوق"), icon: "impact" },
  { group: "core", href: "/assistant", label: L("AI assistant", "Assistant IA", "المساعد الذكي"), icon: "ai" },

  { group: "pro", href: "/historical", label: L("Historical data", "Données historiques", "البيانات التاريخية"), icon: "history", feature: "historical" },
  { group: "pro", href: "/sentiment", label: L("Market sentiment", "Sentiment de marché", "معنويات السوق"), icon: "sentiment", feature: "sentiment" },
  { group: "pro", href: "/central-banks", label: L("Central banks", "Banques centrales", "البنوك المركزية"), icon: "bank", feature: "central_banks" },
  { group: "pro", href: "/rate-expectations", label: L("Rate expectations", "Anticipations de taux", "توقعات الفائدة"), icon: "rates", feature: "rate_expectations" },
  { group: "pro", href: "/economic-surprise", label: L("Economic surprise", "Surprise économique", "المفاجآت الاقتصادية"), icon: "surprise", feature: "surprise" },
  { group: "pro", href: "/scenarios", label: L("News scenarios", "Scénarios d'actualité", "سيناريوهات الأخبار"), icon: "scenario", feature: "news_scenarios" },
  { group: "pro", href: "/reports", label: L("Reports", "Rapports", "التقارير"), icon: "report", feature: "reports" },
  { group: "pro", href: "/alerts", label: L("Alerts", "Alertes", "التنبيهات"), icon: "bell", feature: "alerts" },
  { group: "pro", href: "/multi-country", label: L("Multi-country", "Multi-pays", "متعدد الدول"), icon: "globe", feature: "multi_country" },

  { group: "premium", href: "/macro", label: L("Macro dashboard", "Tableau macro", "لوحة الاقتصاد الكلي"), icon: "macro", feature: "macro" },
  { group: "premium", href: "/correlation", label: L("Correlation matrix", "Matrice de corrélation", "مصفوفة الارتباط"), icon: "grid", feature: "correlation" },
  { group: "premium", href: "/simulator", label: L("Scenario simulator", "Simulateur de scénarios", "محاكي السيناريوهات"), icon: "sim", feature: "simulator" },
  { group: "premium", href: "/reaction", label: L("Reaction prediction", "Prévision de réaction", "توقع ردّ الفعل"), icon: "reaction", feature: "reaction" },
  { group: "premium", href: "/institutional-reports", label: L("Institutional reports", "Rapports institutionnels", "تقارير مؤسسية"), icon: "report", feature: "institutional" },
  { group: "premium", href: "/patterns", label: L("Pattern recognition", "Reconnaissance de schémas", "التعرّف على الأنماط"), icon: "pattern", feature: "patterns" },
  { group: "premium", href: "/interconnection", label: L("Global interconnection", "Interconnexions mondiales", "الترابط العالمي"), icon: "network", feature: "interconnection" },
  { group: "premium", href: "/dashboards", label: L("Custom dashboards", "Tableaux personnalisés", "لوحات مخصصة"), icon: "dashboard", feature: "dashboards" },
  { group: "premium", href: "/briefing", label: L("Personal briefing", "Briefing personnel", "الإحاطة الشخصية"), icon: "briefing", feature: "briefing" },
  { group: "premium", href: "/api-access", label: L("API access", "Accès API", "الوصول عبر API"), icon: "api", feature: "api" },

  { group: "tools", href: "/strength", label: L("Currency strength", "Force des devises", "قوة العملات"), icon: "radar", feature: "strength" },
  { group: "tools", href: "/week-ahead", label: L("Week-ahead planner", "Planificateur de semaine", "مخطط الأسبوع"), icon: "week", feature: "week_ahead" },
  { group: "tools", href: "/learn", label: L("Learning path", "Parcours d'apprentissage", "مسار التعلّم"), icon: "learn" },
  { group: "tools", href: "/glossary", label: L("Glossary", "Glossaire", "المسرد"), icon: "glossary" },

  { group: "account", href: "/account/profile", label: L("Profile", "Profil", "الملف الشخصي"), icon: "user" },
  { group: "account", href: "/account/billing", label: L("Billing", "Facturation", "الفوترة"), icon: "card" },
  { group: "account", href: "/account/preferences", label: L("Preferences", "Préférences", "التفضيلات"), icon: "settings" },
];
