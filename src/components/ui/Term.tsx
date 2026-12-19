"use client";
import { useId, useState, type ReactNode } from "react";
import { getTerm } from "@/config/glossary";
import { useT } from "@/i18n/client";

/** Glossary tooltip: <Term id="hawkish">hawkish</Term>. Accessible on hover, focus and tap. */
export function Term({ id, children }: { id: string; children: ReactNode }) {
  const { t } = useT();
  const g = getTerm(id);
  const [open, setOpen] = useState(false);
  const uid = useId();
  if (!g) return <>{children}</>;
  return (
    <span className="relative inline-block" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button type="button" aria-describedby={open ? uid : undefined} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)} onClick={() => setOpen((o) => !o)}
        className="cursor-help border-b border-dotted border-gold text-inherit">{children}</button>
      {open && (
        <span id={uid} role="tooltip" className="glass absolute bottom-full start-1/2 z-30 mb-2 w-64 -translate-x-1/2 rounded-xl p-3 text-start text-xs leading-relaxed text-fg shadow-xl rtl:translate-x-1/2">
          <strong className="mb-1 block text-gold">{t(g.term)}</strong>{t(g.def)}
        </span>
      )}
    </span>
  );
}
