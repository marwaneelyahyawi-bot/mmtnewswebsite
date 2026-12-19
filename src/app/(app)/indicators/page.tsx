import type { Metadata } from "next";
import Link from "next/link";
import { ImpactMeter } from "@/components/data";
import { Reveal } from "@/components/motion";
import { Badge, PageHeader } from "@/components/ui/primitives";
import { INDICATORS } from "@/config/indicators";
import { L } from "@/i18n";
import { getT } from "@/i18n/server";

export const metadata: Metadata = { title: "Indicators library" };

export default async function IndicatorsPage() {
  const { t, locale } = await getT();
  return (
    <>
      <PageHeader eyebrow={t(L("Library", "Bibliothèque", "المكتبة"))} title={t(L("Economic indicators, explained", "Les indicateurs économiques, expliqués", "المؤشرات الاقتصادية، مشروحة"))}
        desc={t(L("Each indicator has a plain-language version for beginners and a full-detail version. Open one to see why it matters and how markets read it.", "Chaque indicateur a une version en langage simple pour les débutants et une version détaillée. Ouvrez-en un pour voir son importance et comment les marchés le lisent.", "لكل مؤشر نسخة بلغة بسيطة للمبتدئين وأخرى مفصّلة. افتح أحدها لترى أهميته وكيف تقرأه الأسواق."))} />
      <div className="grid gap-4 md:grid-cols-2">
        {INDICATORS.map((i, k) => (
          <Reveal key={i.id} delay={(k % 2) * 0.06}>
            <Link href={`/indicators/${i.id}`} className="card card-hover block h-full p-6">
              <div className="mb-3 flex items-center justify-between gap-3">
                <Badge tone="gold">{i.short}</Badge>
                <div className="flex items-center gap-3 text-xs text-faint"><span>{t(i.freq)}</span><ImpactMeter level={i.importance} locale={locale} /></div>
              </div>
              <h2 className="font-display text-2xl font-semibold">{t(i.name)}</h2>
              <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{t(i.simple)}</p>
            </Link>
          </Reveal>
        ))}
      </div>
    </>
  );
}
