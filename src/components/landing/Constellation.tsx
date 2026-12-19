"use client";
import { motion } from "framer-motion";
import { L } from "@/i18n";
import { useT } from "@/i18n/client";

const NODES = [
  { x: 50, y: 8, l: L("Inflation", "Inflation", "التضخم") },
  { x: 90, y: 32, l: L("Jobs", "Emploi", "الوظائف") },
  { x: 86, y: 74, l: L("Growth", "Croissance", "النمو") },
  { x: 50, y: 94, l: L("Central banks", "Banques centrales", "البنوك المركزية") },
  { x: 14, y: 74, l: L("Interest rates", "Taux d'intérêt", "الفائدة") },
  { x: 10, y: 32, l: L("Risk appetite", "Appétit du risque", "شهية المخاطرة") },
];

/** Hero visual: how fundamentals feed into a market. Purely illustrative, contains no data. */
export function Constellation() {
  const { t } = useT();
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[520px]" aria-hidden>
      <div className="absolute inset-[8%] rounded-full border border-gold/15" />
      <div className="absolute inset-[22%] rounded-full border border-gold/10" />
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full">
        {NODES.map((n, i) => (
          <motion.line key={i} x1="50" y1="51" x2={n.x} y2={n.y} stroke="var(--gold)" strokeOpacity="0.55" strokeWidth="0.35" strokeDasharray="1.6 1.6"
            initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ duration: 1.2, delay: 0.3 + i * 0.12 }}
            style={{ animation: "dash-flow 2.4s linear infinite" }} />
        ))}
      </svg>
      <div className="absolute start-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rtl:translate-x-1/2">
        <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.8 }}
          className="relative grid size-28 place-items-center rounded-full border border-gold/50 bg-surface text-center shadow-[0_0_60px_-10px_var(--gold)]">
          <span className="live-dot absolute inset-0 rounded-full bg-gold/20" />
          <span className="relative font-display text-xl font-semibold leading-tight">{t(L("Your market", "Votre marché", "سوقك"))}</span>
        </motion.div>
      </div>
      {NODES.map((n, i) => (
        <motion.div key={i} className="absolute -translate-x-1/2 -translate-y-1/2 rtl:translate-x-1/2" style={{ left: `${n.x}%`, top: `${n.y}%` }}
          initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.5 + i * 0.12, duration: 0.5 }}>
          <div className="glass whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium shadow-lg" style={{ animation: `float-y ${5 + (i % 3)}s ease-in-out ${i * 0.4}s infinite` }}>
            <span className="me-2 inline-block size-1.5 rounded-full bg-gold align-middle" />{t(n.l)}
          </div>
        </motion.div>
      ))}
    </div>
  );
}
