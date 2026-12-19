import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AiRunner } from "@/components/ai/AiRunner";
import { runnerData } from "@/components/ai/runner-data";
import { PageHeader } from "@/components/ui/primitives";
import { L } from "@/i18n";
import { getT } from "@/i18n/server";
import { usedToday } from "@/lib/usage";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Market impact" };

export default async function ImpactPage({ searchParams }: { searchParams: Promise<{ market?: string }> }) {
  const { t, locale } = await getT();
  const v = await getViewer();
  if (!v.user) redirect("/login?next=/impact");
  const { market } = await searchParams;
  const used = await usedToday(v.user.id, "impact");
  return (
    <>
      <PageHeader eyebrow={t(L("Market impact", "Impact sur le marché", "أثر السوق"))} title={t(L("How could a release affect a market?", "Comment une publication peut-elle influencer un marché ?", "كيف قد يؤثر إصدار ما في سوق ما؟"))}
        desc={v.limits.impactPerDay === null ? t(L("Pick a market and a release to get a clear explanation of the transmission mechanism.", "Choisissez un marché et une publication pour obtenir une explication claire du mécanisme de transmission.", "اختر سوقًا وإصدارًا لتحصل على شرح واضح لآلية انتقال الأثر.")) : t(L("Your plan includes one market-impact analysis per day. Pro makes it unlimited across gold, forex and indices.", "Votre offre inclut une analyse d'impact par jour. Pro la rend illimitée sur l'or, le forex et les indices.", "تشمل باقتك تحليل أثر واحدًا يوميًا. برو يجعله غير محدود على الذهب والفوركس والمؤشرات."))} />
      <AiRunner mode="impact" {...runnerData(locale)} defaultMarket={market} quota={{ used, limit: v.limits.impactPerDay }} cta={L("Explain the impact", "Expliquer l'impact", "اشرح الأثر")} />
    </>
  );
}
