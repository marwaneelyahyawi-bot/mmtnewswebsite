"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { LOCALES, LOCALE_META, type Locale } from "@/i18n";
import { useT } from "@/i18n/client";
import { ui } from "@/i18n/ui";
import { setLocaleAction, setThemeAction } from "@/lib/actions";
import { Moon, Sun } from "@/components/ui/icons";
import { Globe2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function LocaleSwitcher() {
  const { locale, t } = useT();
  const [open, setOpen] = useState(false);
  const [, start] = useTransition();
  const router = useRouter();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  const pick = (l: Locale) => {
    setOpen(false);
    document.documentElement.lang = l;
    document.documentElement.dir = l === "ar" ? "rtl" : "ltr";
    start(async () => { await setLocaleAction(l); router.refresh(); });
  };
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen((o) => !o)} aria-haspopup="listbox" aria-expanded={open} aria-label={t(ui.language)} className="flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm text-muted transition hover:bg-surface-2 hover:text-fg">
        <Globe2 className="size-4" aria-hidden /> <span className="font-medium">{LOCALE_META[locale].short}</span>
      </button>
      {open && (
        <ul role="listbox" className="glass absolute end-0 top-full z-50 mt-2 w-40 overflow-hidden rounded-xl p-1 shadow-2xl">
          {LOCALES.map((l) => (
            <li key={l}><button role="option" aria-selected={l === locale} onClick={() => pick(l)} className={cn("flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm hover:bg-gold-soft", l === locale && "text-gold")}>{LOCALE_META[l].label}<span className="text-xs text-faint">{LOCALE_META[l].short}</span></button></li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function ThemeToggle() {
  const { t } = useT();
  const [, start] = useTransition();
  const toggle = () => {
    const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    start(() => { void setThemeAction(next); });
  };
  return (
    <button onClick={toggle} aria-label={t(ui.theme)} className="grid size-9 place-items-center rounded-lg text-muted transition hover:bg-surface-2 hover:text-fg">
      <Sun className="hidden size-4 [[data-theme=dark]_&]:block" aria-hidden />
      <Moon className="hidden size-4 [[data-theme=light]_&]:block" aria-hidden />
    </button>
  );
}
