import Link from "next/link";
import type { ReactNode } from "react";
import { PLANS, type PlanId } from "@/config/entitlements";
import { tx, type Locale, type Tx } from "@/i18n";
import { cn } from "@/lib/utils";
import { ArrowRight, Inbox, TriangleAlert } from "./icons";

export function Card({ className, children, hover }: { className?: string; children: ReactNode; hover?: boolean }) {
  return <div className={cn("card", hover && "card-hover", className)}>{children}</div>;
}

const TONES = {
  gold: "bg-gold-soft text-gold border-gold/30",
  up: "bg-up/10 text-up border-up/30",
  down: "bg-down/10 text-down border-down/30",
  warn: "bg-warn/10 text-warn border-warn/30",
  muted: "bg-surface-2 text-muted border-line",
  brand: "bg-brand/30 text-fg border-brand",
} as const;
export function Badge({ tone = "muted", children, className }: { tone?: keyof typeof TONES; children: ReactNode; className?: string }) {
  return <span className={cn("inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium leading-5 whitespace-nowrap", TONES[tone], className)}>{children}</span>;
}
export function PlanBadge({ plan, locale }: { plan: PlanId; locale: Locale }) {
  return <Badge tone={plan === "premium" ? "gold" : plan === "pro" ? "brand" : "muted"}>{tx(PLANS[plan].name, locale)}</Badge>;
}

export const btn = (variant: "primary" | "ghost" | "outline" = "primary", size: "sm" | "md" | "lg" = "md") =>
  cn(
    "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all duration-200 active:scale-[0.97] disabled:opacity-50 disabled:pointer-events-none cursor-pointer select-none",
    size === "sm" && "h-9 px-3.5 text-sm",
    size === "md" && "h-11 px-5 text-sm",
    size === "lg" && "h-13 px-7 text-base",
    variant === "primary" && "bg-gold text-on-gold hover:brightness-110 shadow-[0_8px_24px_-12px_var(--gold)]",
    variant === "outline" && "border border-line text-fg hover:border-gold/60 hover:bg-gold-soft",
    variant === "ghost" && "text-muted hover:text-fg hover:bg-surface-2"
  );

export function ButtonLink({ href, variant = "primary", size = "md", children, className, arrow }: { href: string; variant?: "primary" | "ghost" | "outline"; size?: "sm" | "md" | "lg"; children: ReactNode; className?: string; arrow?: boolean }) {
  return (
    <Link href={href} className={cn(btn(variant, size), "group", className)}>
      {children}
      {arrow && <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" aria-hidden />}
    </Link>
  );
}

export function PageHeader({ eyebrow, title, desc, actions, badge }: { eyebrow?: string; title: string; desc?: string; actions?: ReactNode; badge?: ReactNode }) {
  return (
    <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-3xl">
        <div className="mb-2 flex items-center gap-2">
          {eyebrow && <span className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">{eyebrow}</span>}
          {badge}
        </div>
        <h1 className="font-display text-4xl font-semibold leading-tight sm:text-5xl">{title}</h1>
        {desc && <p className="mt-3 text-base leading-relaxed text-muted">{desc}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

export function SectionTitle({ title, desc, action }: { title: string; desc?: string; action?: ReactNode }) {
  return (
    <div className="mb-4 mt-10 flex items-end justify-between gap-4 first:mt-0">
      <div>
        <h2 className="font-display text-2xl font-semibold">{title}</h2>
        {desc && <p className="mt-1 text-sm text-muted">{desc}</p>}
      </div>
      {action}
    </div>
  );
}

export const Skeleton = ({ className }: { className?: string }) => <div className={cn("skeleton", className)} aria-hidden />;

export function EmptyState({ title, desc, action, ghost, icon }: { title: string; desc?: string; action?: ReactNode; ghost?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="card relative overflow-hidden p-8 text-center sm:p-12" role="status">
      {ghost && <div className="pointer-events-none mx-auto mb-6 max-w-md opacity-60" aria-hidden>{ghost}</div>}
      <div className="mx-auto mb-4 grid size-12 place-items-center rounded-2xl bg-gold-soft text-gold">{icon ?? <Inbox className="size-5" aria-hidden />}</div>
      <h3 className="font-display text-xl font-semibold">{title}</h3>
      {desc && <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">{desc}</p>}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}

export function ErrorState({ title, desc, action }: { title: string; desc?: string; action?: ReactNode }) {
  return (
    <div className="card border-down/30 p-8 text-center" role="alert">
      <div className="mx-auto mb-4 grid size-12 place-items-center rounded-2xl bg-down/10 text-down"><TriangleAlert className="size-5" aria-hidden /></div>
      <h3 className="font-display text-xl font-semibold">{title}</h3>
      {desc && <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">{desc}</p>}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}

export function Stat({ label, value, hint, tone }: { label: string; value: ReactNode; hint?: string; tone?: "up" | "down" }) {
  return (
    <div className="card p-5">
      <div className="text-xs uppercase tracking-wider text-faint">{label}</div>
      <div className={cn("mt-2 font-display text-3xl font-semibold", tone === "up" && "text-up", tone === "down" && "text-down")}>{value}</div>
      {hint && <div className="mt-1 text-xs text-muted">{hint}</div>}
    </div>
  );
}

export const T = ({ x, l }: { x: Tx; l: Locale }) => <>{tx(x, l)}</>;
