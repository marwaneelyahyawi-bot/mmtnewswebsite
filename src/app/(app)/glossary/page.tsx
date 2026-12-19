import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { GLOSSARY } from "@/config/glossary";
import { L } from "@/i18n";
import { getT } from "@/i18n/server";

export const metadata: Metadata = { title: "Glossary" };

export default async function GlossaryPage() {
  const { t, locale } = await getT();
  const items = [...GLOSSARY].sort((a, b) => t(a.term).localeCompare(t(b.term), locale));
  return (
    <>
      <PageHeader eyebrow={t(L("Learn", "Apprendre", "تعلّم"))} title={t(L("Glossary", "Glossaire", "المسرد"))} desc={t(L("The vocabulary of fundamental analysis in plain language. The same definitions appear as tooltips across the platform.", "Le vocabulaire de l'analyse fondamentale en langage simple. Les mêmes définitions apparaissent en infobulles sur toute la plateforme.", "مفردات التحليل الأساسي بلغة بسيطة. نفس التعريفات تظهر كشروحات منبثقة في كل المنصة."))} />
      <dl className="grid gap-4 md:grid-cols-2">
        {items.map((g) => <div key={g.id} id={g.id} className="card scroll-mt-24 p-5 target:border-gold"><dt className="font-display text-xl font-semibold text-gold">{t(g.term)}</dt><dd className="mt-1.5 text-sm leading-relaxed text-muted">{t(g.def)}</dd></div>)}
      </dl>
    </>
  );
}
