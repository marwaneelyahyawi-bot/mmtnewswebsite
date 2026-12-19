import { L } from "@/i18n";

export const SITE = {
  name: "MMT Fundamentals",
  brand: "Moroccan Money Tree",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  academyUrl: process.env.NEXT_PUBLIC_ACADEMY_URL ?? "",
  supportEmail: process.env.SUPPORT_EMAIL ?? "support@example.com",
  logoSrc: "/brand/mmt-logo.png", // DO NOT EDIT THE FILE: drop the official logo here exactly as provided.
};

export const DISCLAIMER = L(
  "Educational content only. MMT Fundamentals explains how economic data and policy relate to markets. It is not investment advice, not a recommendation to buy or sell anything, and past behaviour does not predict future results. Trading involves a risk of loss.",
  "Contenu éducatif uniquement. MMT Fundamentals explique comment les données économiques et les politiques se relient aux marchés. Il ne s'agit ni d'un conseil en investissement ni d'une recommandation d'achat ou de vente ; les comportements passés ne prédisent pas les résultats futurs. Le trading comporte un risque de perte.",
  "محتوى تعليمي فقط. يشرح MMT Fundamentals كيف ترتبط البيانات الاقتصادية والسياسات بالأسواق. وهو ليس نصيحة استثمارية ولا توصية بشراء أو بيع أي شيء، والسلوك السابق لا يتنبأ بالنتائج المستقبلية. التداول ينطوي على مخاطر الخسارة."
);
export const DISCLAIMER_SHORT = L(
  "Educational analysis, not investment advice.",
  "Analyse éducative, pas un conseil en investissement.",
  "تحليل تعليمي وليس نصيحة استثمارية."
);
