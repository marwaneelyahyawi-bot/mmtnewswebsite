import { L, type Tx } from "@/i18n";

export const WIDGET_TYPES = ["market", "calendar", "sentiment", "central_banks", "news", "surprise"] as const;
export type WidgetType = (typeof WIDGET_TYPES)[number];
export const WIDGET_LABEL: Record<WidgetType, Tx> = {
  market: L("Market card", "Carte marché", "بطاقة سوق"),
  calendar: L("Upcoming events", "Prochains événements", "الأحداث القادمة"),
  sentiment: L("Sentiment", "Sentiment", "المعنويات"),
  central_banks: L("Central bank rates", "Taux des banques centrales", "فائدة البنوك المركزية"),
  news: L("Latest news", "Dernières actualités", "آخر الأخبار"),
  surprise: L("Economic surprise", "Surprise économique", "المفاجأة الاقتصادية"),
};
