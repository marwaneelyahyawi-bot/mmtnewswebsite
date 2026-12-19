import type { ReactNode } from "react";
import Link from "next/link";
import { LogoMark } from "@/components/brand/Logo";
import { LocaleSwitcher, ThemeToggle } from "@/components/shell/controls";
import { L } from "@/i18n";
import { getT } from "@/i18n/server";

export default async function AuthLayout({ children }: { children: ReactNode }) {
  const { t } = await getT();
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.05fr_1fr]">
      <aside className="arabesque relative hidden flex-col justify-between overflow-hidden bg-[#10291F] p-12 text-[#F5F1E8] lg:flex">
        <div className="bg-grain absolute inset-0" aria-hidden />
        <Link href="/" className="relative" aria-label="Home"><LogoMark size={120} /></Link>
        <div className="relative max-w-md">
          <h2 className="font-display text-5xl font-semibold leading-[1.1]">{t(L("Understand what moves the markets.", "Comprenez ce qui fait bouger les marchés.", "افهم ما الذي يحرّك الأسواق."))}</h2>
          <p className="mt-5 text-[#F5F1E8]/70">{t(L("Economic data, central banks and AI explanations, in Arabic, French and English.", "Données économiques, banques centrales et explications IA, en arabe, français et anglais.", "بيانات اقتصادية وبنوك مركزية وشروحات بالذكاء الاصطناعي بالعربية والفرنسية والإنجليزية."))}</p>
        </div>
        <p className="relative text-xs text-[#F5F1E8]/50">{t(L("Educational content, not investment advice.", "Contenu éducatif, pas un conseil en investissement.", "محتوى تعليمي وليس نصيحة استثمارية."))}</p>
      </aside>
      <div className="relative flex flex-col px-5 py-6 sm:px-12">
        <div className="flex items-center justify-between lg:justify-end">
          <Link href="/" className="lg:hidden" aria-label="Home"><LogoMark size={48} /></Link>
          <div className="flex items-center gap-1"><LocaleSwitcher /><ThemeToggle /></div>
        </div>
        <main id="main" className="m-auto w-full max-w-md py-10">{children}</main>
      </div>
    </div>
  );
}
