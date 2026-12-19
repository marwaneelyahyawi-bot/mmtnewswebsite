import Link from "next/link";
import { LogoLockup } from "@/components/brand/Logo";
import { DISCLAIMER, SITE } from "@/config/site";
import { L } from "@/i18n";
import { getT } from "@/i18n/server";
import { ui } from "@/i18n/ui";

export async function MarketingFooter() {
  const { t } = await getT();
  const cols = [
    { h: L("Platform", "Plateforme", "المنصة"), links: [["/markets", L("Markets", "Marchés", "الأسواق")], ["/calendar", L("Economic calendar", "Calendrier économique", "التقويم الاقتصادي")], ["/indicators", L("Indicators", "Indicateurs", "المؤشرات")], ["/assistant", L("AI assistant", "Assistant IA", "المساعد الذكي")]] },
    { h: L("Learn", "Apprendre", "تعلّم"), links: [["/learn", L("Learning path", "Parcours d'apprentissage", "مسار التعلّم")], ["/glossary", L("Glossary", "Glossaire", "المسرد")], ["/week-ahead", L("Week-ahead planner", "Planificateur de semaine", "مخطط الأسبوع")]] },
    { h: L("Company", "Société", "الشركة"), links: [["/about", L("About MMT", "À propos de MMT", "عن MMT")], ["/pricing", L("Pricing", "Tarifs", "الأسعار")], ["/legal", L("Legal & disclaimer", "Mentions légales et avertissement", "القانونية والتنبيه")]] },
  ] as const;
  return (
    <footer className="mt-24 border-t border-line bg-surface/40">
      <div className="mx-auto grid max-w-[1240px] gap-10 px-4 py-14 sm:px-8 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <LogoLockup size={52} />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">{t(ui.brandTag)}</p>
        </div>
        {cols.map((c) => (
          <div key={c.h.en}>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-faint">{t(c.h)}</h3>
            <ul className="space-y-2 text-sm">{c.links.map(([h, l]) => <li key={h}><Link href={h} className="text-muted transition hover:text-gold">{t(l)}</Link></li>)}</ul>
          </div>
        ))}
      </div>
      <div className="border-t border-line">
        <div className="mx-auto max-w-[1240px] space-y-3 px-4 py-6 text-xs leading-relaxed text-faint sm:px-8">
          <p>{t(DISCLAIMER)}</p>
          <p>© {new Date().getFullYear()} Moroccan Money Tree · {SITE.name}</p>
        </div>
      </div>
    </footer>
  );
}
