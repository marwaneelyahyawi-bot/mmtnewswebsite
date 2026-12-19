import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Chat } from "@/components/ai/Chat";
import { PageHeader, PlanBadge } from "@/components/ui/primitives";
import { L } from "@/i18n";
import { getT } from "@/i18n/server";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "AI assistant" };

export default async function AssistantPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { t, locale } = await getT();
  const v = await getViewer();
  if (!v.user) redirect("/login?next=/assistant");
  const { q } = await searchParams;
  return (
    <>
      <PageHeader eyebrow={t(L("AI assistant", "Assistant IA", "المساعد الذكي"))} title={t(L("Your fundamentals tutor", "Votre tuteur en fondamentaux", "معلّمك في التحليل الأساسي"))} badge={<PlanBadge plan={v.plan} locale={locale} />}
        desc={t(L("Ask in your own words. The assistant explains concepts, indicators and how markets connect, and cites where its answers come from.", "Posez vos questions avec vos mots. L'assistant explique concepts, indicateurs et liens entre marchés, et cite ses sources.", "اسأل بكلماتك. يشرح المساعد المفاهيم والمؤشرات وكيف ترتبط الأسواق، ويذكر مصادر إجاباته."))} />
      <Chat initialQuestion={q?.slice(0, 300)} limit={v.limits.aiChatPerDay} />
    </>
  );
}
