// "Ghost" visuals: abstract, number-free outlines used behind empty and locked states.
// They never show values, so they cannot be mistaken for real data.
export function GhostBars() {
  return (
    <div className="flex h-32 items-end gap-2" aria-hidden>
      {[40, 65, 30, 80, 55, 70, 45, 90, 60].map((h, i) => <div key={i} className="skeleton flex-1" style={{ height: `${h}%` }} />)}
    </div>
  );
}
export function GhostLine() {
  return (
    <svg viewBox="0 0 300 100" className="h-32 w-full" aria-hidden>
      <path d="M0 70 C30 60 50 30 80 45 S130 85 160 55 S230 10 300 30" fill="none" stroke="var(--line)" strokeWidth="2" strokeDasharray="4 6" style={{ animation: "dash-flow 2s linear infinite" }} />
      <path d="M0 99 H300" stroke="var(--line)" />
    </svg>
  );
}
export function GhostRadar() {
  const pts = (f: number) => [0, 1, 2, 3, 4, 5].map((i) => `${100 + 70 * f * Math.sin((i * Math.PI) / 3)},${100 - 70 * f * Math.cos((i * Math.PI) / 3)}`).join(" ");
  return (
    <svg viewBox="0 0 200 200" className="mx-auto h-48 w-48" aria-hidden>
      {[0.33, 0.66, 1].map((f) => <polygon key={f} points={pts(f)} fill="none" stroke="var(--line)" strokeWidth="1" />)}
      {[0, 1, 2, 3, 4, 5].map((i) => <line key={i} x1="100" y1="100" x2={100 + 70 * Math.sin((i * Math.PI) / 3)} y2={100 - 70 * Math.cos((i * Math.PI) / 3)} stroke="var(--line)" />)}
    </svg>
  );
}
export function GhostGrid({ n = 6 }: { n?: number }) {
  return (
    <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${n}, 1fr)` }} aria-hidden>
      {Array.from({ length: n * n }).map((_, i) => <div key={i} className="skeleton aspect-square !rounded-md" style={{ opacity: 0.35 + ((i * 7) % 5) / 10 }} />)}
    </div>
  );
}
export function GhostRows({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-3" aria-hidden>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-3">
          <div className="skeleton size-9 !rounded-full" />
          <div className="flex-1 space-y-2"><div className="skeleton h-3 w-2/3" /><div className="skeleton h-2.5 w-1/3" /></div>
          <div className="skeleton h-6 w-16" />
        </div>
      ))}
    </div>
  );
}
export function GhostGauge() {
  return (
    <svg viewBox="0 0 200 110" className="mx-auto h-32 w-56" aria-hidden>
      <path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke="var(--line)" strokeWidth="14" strokeLinecap="round" />
      <circle cx="100" cy="100" r="7" fill="var(--line)" />
    </svg>
  );
}
