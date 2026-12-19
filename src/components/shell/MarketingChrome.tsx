"use client";
import Link from "next/link";
import { useState } from "react";
import { useT } from "@/i18n/client";
import { L } from "@/i18n";
import { ui } from "@/i18n/ui";
import { LogoLockup } from "@/components/brand/Logo";
import { btn } from "@/components/ui/primitives";
import { Menu, X } from "@/components/ui/icons";
import { LocaleSwitcher, ThemeToggle } from "./controls";

const LINKS = [
  { href: "/markets", label: L("Markets", "Marchés", "الأسواق") },
  { href: "/indicators", label: L("Indicators", "Indicateurs", "المؤشرات") },
  { href: "/pricing", label: L("Pricing", "Tarifs", "الأسعار") },
  { href: "/about", label: L("About", "À propos", "من نحن") },
];

export function MarketingHeader({ loggedIn }: { loggedIn: boolean }) {
  const { t } = useT();
  const [open, setOpen] = useState(false);
  return (
    <header className="glass sticky top-0 z-40 border-x-0 border-t-0">
      <div className="mx-auto flex h-16 max-w-[1240px] items-center gap-6 px-4 sm:px-8">
        <Link href="/" aria-label="MMT Fundamentals"><LogoLockup size={40} /></Link>
        <nav className="ms-6 hidden items-center gap-1 md:flex" aria-label="Main">
          {LINKS.map((l) => <Link key={l.href} href={l.href} className="rounded-lg px-3 py-2 text-sm text-muted transition hover:bg-surface-2 hover:text-fg">{t(l.label)}</Link>)}
        </nav>
        <div className="ms-auto flex items-center gap-1">
          <LocaleSwitcher /><ThemeToggle />
          {loggedIn ? (
            <Link href="/markets" className={`${btn("primary", "sm")} ms-2 hidden sm:inline-flex`}>{t(L("Open platform", "Ouvrir la plateforme", "فتح المنصة"))}</Link>
          ) : (
            <>
              <Link href="/login" className={`${btn("ghost", "sm")} hidden sm:inline-flex`}>{t(ui.signIn)}</Link>
              <Link href="/register" className={`${btn("primary", "sm")} ms-1 hidden sm:inline-flex`}>{t(ui.getStarted)}</Link>
            </>
          )}
          <button className="grid size-9 place-items-center rounded-lg text-muted hover:bg-surface-2 md:hidden" onClick={() => setOpen((o) => !o)} aria-label={t(ui.menu)} aria-expanded={open}>{open ? <X className="size-5" /> : <Menu className="size-5" />}</button>
        </div>
      </div>
      {open && (
        <div className="border-t border-line px-4 pb-4 pt-2 md:hidden">
          {LINKS.map((l) => <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-3 text-sm hover:bg-surface-2">{t(l.label)}</Link>)}
          <div className="mt-2 flex gap-2">
            {loggedIn ? <Link href="/markets" className={`${btn("primary")} flex-1`}>{t(L("Open platform", "Ouvrir la plateforme", "فتح المنصة"))}</Link> : <>
              <Link href="/login" className={`${btn("outline")} flex-1`}>{t(ui.signIn)}</Link>
              <Link href="/register" className={`${btn("primary")} flex-1`}>{t(ui.signUp)}</Link></>}
          </div>
        </div>
      )}
    </header>
  );
}
