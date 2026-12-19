import type { SeriesPoint } from "@/data/types";

/** Lightweight SVG line chart (no chart dependency). Draws in with a CSS animation. */
export function LineChart({ points, height = 260, unit }: { points: SeriesPoint[]; height?: number; unit?: string }) {
  if (points.length < 2) return null;
  const W = 800, H = height, pad = { l: 8, r: 8, t: 12, b: 24 };
  const vals = points.map((p) => p.value);
  const min = Math.min(...vals), max = Math.max(...vals), span = max - min || 1;
  const x = (i: number) => pad.l + (i / (points.length - 1)) * (W - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - (v - min) / span) * (H - pad.t - pad.b);
  const d = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(" ");
  const area = `${d} L${x(points.length - 1)},${H - pad.b} L${x(0)},${H - pad.b} Z`;
  const ticks = [0, 0.25, 0.5, 0.75, 1];
  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Chart" preserveAspectRatio="none" style={{ height }}>
        <defs><linearGradient id="lc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--gold)" stopOpacity="0.28" /><stop offset="1" stopColor="var(--gold)" stopOpacity="0" /></linearGradient></defs>
        {ticks.map((t) => <line key={t} x1={pad.l} x2={W - pad.r} y1={pad.t + t * (H - pad.t - pad.b)} y2={pad.t + t * (H - pad.t - pad.b)} stroke="var(--line)" strokeDasharray="3 5" />)}
        <path d={area} fill="url(#lc)" />
        <path d={d} fill="none" stroke="var(--gold)" strokeWidth="2.2" strokeLinejoin="round" pathLength={1} strokeDasharray="1" style={{ animation: "draw 1.6s ease-out forwards" }} vectorEffect="non-scaling-stroke" />
      </svg>
      <figcaption className="mt-2 flex justify-between text-[11px] text-faint"><span className="num">{points[0].date}</span><span>{unit}</span><span className="num">{points[points.length - 1].date}</span></figcaption>
      <style>{`@keyframes draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}`}</style>
    </figure>
  );
}
