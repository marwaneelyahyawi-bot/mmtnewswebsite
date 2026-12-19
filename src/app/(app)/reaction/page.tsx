import type { Metadata } from "next";
import { AiRunner } from "@/components/ai/AiRunner";
import { runnerData } from "@/components/ai/runner-data";
import { LockedPage } from "@/components/gate";
import { GhostLine } from "@/components/ui/ghosts";
import { PageHeader } from "@/components/ui/primitives";
import { L } from "@/i18n";
import { getT } from "@/i18n/server";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Market reaction prediction" };

export default async function ReactionPage({ searchParams }: { searchParams: Promise<{ market?: string }> }) {
  const { t, locale } = await getT();
  const v = await getViewer();
  const title = t(L("Market reaction analysis", "Analyse de la réaction des marchés", "تحليل ردّ فعل الأسواق"));
  const desc = t(L("How have markets typically reacted to this kind of surprise, why, and when does the pattern fail?", "Comment les marchés ont-ils typiquement réagi à ce type de surprise, pourquoi, et quand le schéma échoue-t-il ?", "كيف تفاعلت الأسواق عادةً مع هذا النوع من المفاجآت، ولماذا، ومتى يفشل النمط؟"));
  if (!v.can("reaction")) return <LockedPage feature="reaction" title={title} desc={desc} ghost={<div className="card p-8"><GhostLine /></div>} />;
  const { market } = await searchParams;
  return (
    <>
      <PageHeader eyebrow="Premium" title={title} desc={desc} />
      <AiRunner mode="reaction" {...runnerData(locale)} defaultMarket={market} cta={L("Analyse the reaction", "Analyser la réaction", "حلّل ردّ الفعل")} />
    </>
  );
}
