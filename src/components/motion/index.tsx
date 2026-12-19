"use client";
import { animate, motion, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useT } from "@/i18n/client";
import { LOCALE_META } from "@/i18n";
import { cn } from "@/lib/utils";

export function Reveal({ children, delay = 0, y = 16, className }: { children: ReactNode; delay?: number; y?: number; className?: string }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  );
}

/** Tween a number from 0 to `target` once the element is on screen. Honors prefers-reduced-motion. */
export function useTween(target: number, duration = 1.1) {
  const ref = useRef<HTMLElement | null>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reduce = useReducedMotion();
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!inView) return;
    if (reduce) { setV(target); return; }
    const c = animate(0, target, { duration, ease: [0.22, 1, 0.36, 1], onUpdate: setV });
    return () => c.stop();
  }, [inView, target, duration, reduce]);
  return [ref, v] as const;
}

export function Counter({ value, decimals = 0, prefix = "", suffix = "", className }: { value: number; decimals?: number; prefix?: string; suffix?: string; className?: string }) {
  const { locale } = useT();
  const [ref, v] = useTween(value);
  return (
    <span ref={ref} className={cn("num", className)}>
      {prefix}{new Intl.NumberFormat(LOCALE_META[locale].tag, { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(v)}{suffix}
    </span>
  );
}

/** Semicircle meter. value in [min,max]. Colours run from `down` (left) to `up` (right). */
export function Gauge({ value, min = -100, max = 100, leftLabel, rightLabel, centerLabel, size = 220 }: { value: number; min?: number; max?: number; leftLabel?: string; rightLabel?: string; centerLabel?: string; size?: number }) {
  const [ref, k] = useTween(1, 1.2);
  const pct = Math.min(1, Math.max(0, (value - min) / (max - min)));
  const ang = Math.PI * (1 - pct * k); // π → 0
  const r = 80, cx = 100, cy = 100;
  const nx = cx + (r - 14) * Math.cos(ang), ny = cy - (r - 14) * Math.sin(ang);
  const arc = (a0: number, a1: number) => `M ${cx + r * Math.cos(a0)} ${cy - r * Math.sin(a0)} A ${r} ${r} 0 0 1 ${cx + r * Math.cos(a1)} ${cy - r * Math.sin(a1)}`;
  return (
    <div ref={ref as React.RefObject<HTMLDivElement>} className="relative mx-auto" style={{ width: size }} role="img" aria-label={`${centerLabel ?? value}`}>
      <svg viewBox="0 0 200 118" className="w-full overflow-visible">
        <path d={arc(Math.PI, 0)} fill="none" stroke="var(--line)" strokeWidth="14" strokeLinecap="round" />
        <path d={arc(Math.PI, (2 * Math.PI) / 3)} fill="none" stroke="var(--down)" strokeWidth="14" strokeLinecap="round" opacity=".85" />
        <path d={arc((2 * Math.PI) / 3 - 0.04, Math.PI / 3 + 0.04)} fill="none" stroke="var(--warn)" strokeWidth="14" opacity=".85" />
        <path d={arc(Math.PI / 3, 0)} fill="none" stroke="var(--up)" strokeWidth="14" strokeLinecap="round" opacity=".85" />
        <line x1={cx} y1={cy} x2={nx} y2={ny} stroke="var(--fg)" strokeWidth="3" strokeLinecap="round" />
        <circle cx={cx} cy={cy} r="7" fill="var(--gold)" />
      </svg>
      <div className="-mt-1 flex justify-between text-[11px] text-faint"><span>{leftLabel}</span><span>{rightLabel}</span></div>
      {centerLabel && <div className="num mt-1 text-center font-display text-3xl font-semibold">{centerLabel}</div>}
    </div>
  );
}

export function Radar({ axes, size = 320 }: { axes: { label: string; value: number }[]; size?: number }) {
  const [ref, k] = useTween(1, 1.1);
  const n = axes.length, c = 100, R = 70;
  const pt = (i: number, f: number) => [c + R * f * Math.sin((2 * Math.PI * i) / n), c - R * f * Math.cos((2 * Math.PI * i) / n)] as const;
  const poly = axes.map((a, i) => pt(i, (Math.max(0, Math.min(100, a.value)) / 100) * k).join(",")).join(" ");
  return (
    <div ref={ref as React.RefObject<HTMLDivElement>} className="mx-auto" style={{ maxWidth: size }}>
      <svg viewBox="0 0 200 200" className="w-full overflow-visible" role="img">
        {[0.25, 0.5, 0.75, 1].map((f) => (
          <polygon key={f} points={axes.map((_, i) => pt(i, f).join(",")).join(" ")} fill="none" stroke="var(--line)" strokeWidth="0.7" />
        ))}
        {axes.map((a, i) => { const [x, y] = pt(i, 1); const [lx, ly] = pt(i, 1.2); return (
          <g key={a.label}>
            <line x1={c} y1={c} x2={x} y2={y} stroke="var(--line)" strokeWidth="0.7" />
            <text x={lx} y={ly} fontSize="7.5" fill="var(--muted)" textAnchor="middle" dominantBaseline="middle">{a.label}</text>
          </g>); })}
        <polygon points={poly} fill="var(--gold)" fillOpacity="0.22" stroke="var(--gold)" strokeWidth="1.6" strokeLinejoin="round" />
        {axes.map((a, i) => { const [x, y] = pt(i, (a.value / 100) * k); return <circle key={i} cx={x} cy={y} r="2.4" fill="var(--gold)" />; })}
      </svg>
    </div>
  );
}

function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}
export function Countdown({ to, doneLabel, size = "md" }: { to: string; doneLabel: string; size?: "sm" | "md" | "lg" }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const i = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(i);
  }, []);
  const target = new Date(to).getTime();
  if (now === null) return <span className="num text-faint">--:--:--</span>;
  if (target <= now) return <span className="text-sm text-muted">{doneLabel}</span>;
  const p = parts(target - now);
  const two = (n: number) => String(n).padStart(2, "0");
  const cell = (v: string, u: string) => (
    <span className={cn("inline-flex flex-col items-center rounded-lg bg-surface-2 px-2 py-1", size === "lg" && "px-3 py-2")}>
      <span className={cn("num font-semibold", size === "lg" ? "text-3xl" : size === "md" ? "text-lg" : "text-sm")}>{v}</span>
      <span className="text-[9px] uppercase tracking-wider text-faint">{u}</span>
    </span>
  );
  return (
    <span className="inline-flex items-center gap-1.5" role="timer" aria-live="off">
      {p.d > 0 && cell(String(p.d), "d")}{cell(two(p.h), "h")}{cell(two(p.m), "m")}{cell(two(p.s), "s")}
    </span>
  );
}

/** Horizontal bar that grows into place. value 0-100. */
export function Bar({ value, tone = "gold", className }: { value: number; tone?: "gold" | "up" | "down"; className?: string }) {
  return (
    <div className={cn("h-2 overflow-hidden rounded-full bg-surface-2", className)}>
      <motion.div initial={{ width: 0 }} whileInView={{ width: `${Math.max(0, Math.min(100, value))}%` }} viewport={{ once: true }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className={cn("h-full rounded-full", tone === "gold" && "bg-gold", tone === "up" && "bg-up", tone === "down" && "bg-down")} />
    </div>
  );
}
