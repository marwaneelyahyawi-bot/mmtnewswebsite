"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { useT } from "@/i18n/client";
import { ui } from "@/i18n/ui";
import { cn } from "@/lib/utils";

/** "Explain it like I'm new" — switches an indicator explanation between plain language and full detail. */
export function ExplainToggle({ simple, detail, className }: { simple: string; detail: string; className?: string }) {
  const { t } = useT();
  const [easy, setEasy] = useState(true);
  return (
    <div className={className}>
      <div role="tablist" className="mb-3 inline-flex rounded-full border border-line bg-surface-2 p-0.5 text-xs">
        {[true, false].map((v) => (
          <button key={String(v)} role="tab" aria-selected={easy === v} onClick={() => setEasy(v)}
            className={cn("rounded-full px-3 py-1.5 transition-colors", easy === v ? "bg-gold text-on-gold font-semibold" : "text-muted hover:text-fg")}>
            {t(v ? ui.explainNew : ui.fullDetail)}
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.p key={String(easy)} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="text-[15px] leading-relaxed text-fg/90">
          {easy ? simple : detail}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}
