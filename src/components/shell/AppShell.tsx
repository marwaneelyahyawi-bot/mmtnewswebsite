"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { NAV, NAV_GROUPS, type NavGroupId } from "@/config/nav";
import { MARKETS } from "@/config/markets";
import { PLANS, can, type PlanId } from "@/config/entitlements";
import { useT } from "@/i18n/client";
import { ui } from "@/i18n/ui";
import { logoutAction } from "@/lib/auth-actions";
import { cn } from "@/lib/utils";
import { LogoLockup } from "@/components/brand/Logo";
import { Bell, Icon, Lock, Menu, Search, X } from "@/components/ui/icons";
import { LocaleSwitcher, ThemeToggle } from "./controls";

export interface ShellUser { name: string; email: string; role: "user" | "admin" }

function SidebarBody({ plan, user, onNavigate }: { plan: PlanId; user: ShellUser | null; onNavigate?: () => void }) {
  const { t, locale } = useT();
  const path = usePathname();
  const groups = (Object.keys(NAV_GROUPS) as NavGroupId[]).filter((g) => g !== "account" || user);
  return (
    <div className="flex h-full flex-col">
      <div className="px-5 pb-4 pt-5"><Link href="/" onClick={onNavigate} aria-label="MMT Fundamentals"><LogoLockup size={42} /></Link></div>
      <nav className="flex-1 space-y-6 overflow-y-auto px-3 pb-6" aria-label="Main">
        {groups.map((g) => (
          <div key={g}>
            <div className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-faint">{t(NAV_GROUPS[g])}</div>
            <ul className="space-y-0.5">
              {NAV.filter((n) => n.group === g).map((n) => {
                const active = path === n.href || path.startsWith(n.href + "/");
                const locked = n.feature ? !can(plan, n.feature) : false;
                return (
                  <li key={n.href}>
                    <Link href={n.href} onClick={onNavigate} aria-current={active ? "page" : undefined}
                      className={cn("group relative flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors", active ? "bg-gold-soft font-medium text-gold" : "text-muted hover:bg-surface-2 hover:text-fg")}>
                      {active && <motion.span layoutId="nav-active" className="absolute inset-y-1.5 start-0 w-0.5 rounded-full bg-gold" />}
                      <Icon name={n.icon} className="size-4 shrink-0" />
                      <span className="flex-1 truncate">{t(n.label)}</span>
                      {locked && <Lock className="size-3 text-faint" aria-label="locked" />}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        {user?.role === "admin" && (
          <div>
            <div className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-faint">Admin</div>
            {[["/admin/knowledge", "Knowledge base"], ["/admin/content", "Content"]].map(([h, l]) => (
              <Link key={h} href={h} onClick={onNavigate} className={cn("flex items-center gap-3 rounded-xl px-3 py-2 text-sm", path.startsWith(h) ? "bg-gold-soft text-gold" : "text-muted hover:bg-surface-2 hover:text-fg")}>{l}</Link>
            ))}
          </div>
        )}
      </nav>
      <div className="border-t border-line p-4">
        <Link href="/pricing" onClick={onNavigate} className="block rounded-xl border border-gold/25 bg-gold-soft p-3 transition hover:border-gold/60">
          <div className="text-[11px] uppercase tracking-wider text-faint">{t(ui.currentPlan)}</div>
          <div className="flex items-center justify-between">
            <span className="font-display text-lg font-semibold text-gold">{t(PLANS[plan].name)}</span>
            {plan !== "premium" && <span className="text-xs text-muted">{t(ui.upgrade)} →</span>}
          </div>
        </Link>
      </div>
      <span className="sr-only">{locale}</span>
    </div>
  );
}

function Palette({ onClose }: { onClose: () => void }) {
  const { t } = useT();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [i, setI] = useState(0);
  const items = useMemo(() => {
    const all = [
      ...MARKETS.map((m) => ({ href: `/markets/${m.slug}`, label: `${m.symbol} · ${t(m.name)}`, hint: "Market" })),
      ...NAV.map((n) => ({ href: n.href, label: t(n.label), hint: t(NAV_GROUPS[n.group]) })),
    ];
    const s = q.trim().toLowerCase();
    return (s ? all.filter((x) => x.label.toLowerCase().includes(s)) : all).slice(0, 9);
  }, [q, t]);
  const go = (href: string) => { onClose(); router.push(href); };
  return (
    <div className="fixed inset-0 z-[90] grid place-items-start justify-items-center bg-black/55 p-4 pt-[12vh] backdrop-blur-sm" onMouseDown={onClose} role="dialog" aria-modal="true" aria-label={t(ui.search)}>
      <div className="card w-full max-w-xl overflow-hidden" onMouseDown={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Search className="size-4 text-faint" aria-hidden />
          <input autoFocus value={q} onChange={(e) => { setQ(e.target.value); setI(0); }} placeholder={t(ui.search)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") { e.preventDefault(); setI((x) => Math.min(items.length - 1, x + 1)); }
              if (e.key === "ArrowUp") { e.preventDefault(); setI((x) => Math.max(0, x - 1)); }
              if (e.key === "Enter" && items[i]) go(items[i].href);
              if (e.key === "Escape") onClose();
            }}
            className="h-14 flex-1 bg-transparent text-sm outline-none placeholder:text-faint" />
          <kbd className="rounded border border-line px-1.5 py-0.5 text-[10px] text-faint">Esc</kbd>
        </div>
        <ul className="max-h-80 overflow-y-auto p-2" role="listbox">
          {items.map((x, idx) => (
            <li key={x.href} role="option" aria-selected={idx === i}>
              <button onMouseEnter={() => setI(idx)} onClick={() => go(x.href)} className={cn("flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-start text-sm", idx === i && "bg-gold-soft text-gold")}>
                <span>{x.label}</span><span className="text-xs text-faint">{x.hint}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function UserMenu({ user }: { user: ShellUser | null }) {
  const { t } = useT();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  if (!user) return <Link href="/login" className="rounded-lg bg-gold px-3.5 py-2 text-sm font-medium text-on-gold transition hover:brightness-110">{t(ui.signIn)}</Link>;
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen((o) => !o)} aria-haspopup="menu" aria-expanded={open} className="grid size-9 place-items-center rounded-full bg-gold-soft text-sm font-semibold text-gold ring-1 ring-gold/30 transition hover:ring-gold">
        {user.name.slice(0, 1).toUpperCase()}
      </button>
      {open && (
        <div role="menu" className="glass absolute end-0 top-full z-50 mt-2 w-60 rounded-xl p-1.5 shadow-2xl">
          <div className="border-b border-line px-3 py-2"><div className="truncate text-sm font-medium">{user.name}</div><div className="truncate text-xs text-faint">{user.email}</div></div>
          {[["/account/profile", NAV[NAV.length - 3].label], ["/account/billing", NAV[NAV.length - 2].label], ["/account/preferences", NAV[NAV.length - 1].label]].map(([h, l]) => (
            <Link key={h as string} role="menuitem" href={h as string} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2 text-sm hover:bg-gold-soft">{t(l as never)}</Link>
          ))}
          <form action={logoutAction}><button role="menuitem" className="block w-full rounded-lg px-3 py-2 text-start text-sm text-down hover:bg-down/10">{t(ui.signOut)}</button></form>
        </div>
      )}
    </div>
  );
}

export function AppShell({ user, plan, unread, ticker, children }: { user: ShellUser | null; plan: PlanId; unread: number; ticker: ReactNode; children: ReactNode }) {
  const { t, rtl } = useT();
  const [drawer, setDrawer] = useState(false);
  const [palette, setPalette] = useState(false);
  const path = usePathname();
  useEffect(() => setDrawer(false), [path]);
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPalette(true); } };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[272px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh border-e border-line bg-surface/60 lg:block"><SidebarBody plan={plan} user={user} /></aside>
      <AnimatePresence>
        {drawer && (
          <>
            <motion.div className="fixed inset-0 z-40 bg-black/50 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawer(false)} />
            <motion.aside className="fixed inset-y-0 start-0 z-50 w-72 border-e border-line bg-bg lg:hidden" initial={{ x: rtl ? "100%" : "-100%" }} animate={{ x: 0 }} exit={{ x: rtl ? "100%" : "-100%" }} transition={{ type: "spring", damping: 30, stiffness: 320 }}>
              <button onClick={() => setDrawer(false)} aria-label="Close" className="absolute end-3 top-4 grid size-8 place-items-center rounded-lg text-muted hover:bg-surface-2"><X className="size-4" /></button>
              <SidebarBody plan={plan} user={user} onNavigate={() => setDrawer(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
      <div className="min-w-0">
        <header className="glass sticky top-0 z-30 flex h-14 items-center gap-2 border-x-0 border-t-0 px-3 sm:px-6">
          <button className="grid size-9 place-items-center rounded-lg text-muted hover:bg-surface-2 lg:hidden" onClick={() => setDrawer(true)} aria-label={t(ui.menu)}><Menu className="size-5" /></button>
          <button onClick={() => setPalette(true)} className="flex h-9 flex-1 items-center gap-2 rounded-lg border border-line bg-surface-2/60 px-3 text-sm text-faint transition hover:border-gold/40 sm:max-w-sm sm:flex-none sm:basis-80">
            <Search className="size-4" aria-hidden /><span className="truncate">{t(ui.search)}</span><kbd className="ms-auto hidden rounded border border-line px-1.5 text-[10px] sm:block">⌘K</kbd>
          </button>
          <div className="ms-auto flex items-center gap-0.5">
            {user && <Link href="/alerts" aria-label="Notifications" className="relative grid size-9 place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-fg"><Bell className="size-4" />{unread > 0 && <span className="absolute end-1.5 top-1.5 size-2 rounded-full bg-gold" />}</Link>}
            <LocaleSwitcher /><ThemeToggle /><div className="ms-2"><UserMenu user={user} /></div>
          </div>
        </header>
        {ticker}
        {children}
      </div>
      {palette && <Palette onClose={() => setPalette(false)} />}
    </div>
  );
}
