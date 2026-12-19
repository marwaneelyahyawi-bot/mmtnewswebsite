"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { LogoMark } from "./Logo";

/** Elegant intro: soft glow + sweeping gold line AROUND the untouched logo. Shown once per browser session. */
export function IntroSplash({ skip }: { skip: boolean }) {
  const [show, setShow] = useState(!skip);
  useEffect(() => {
    if (skip) return;
    document.cookie = "mmt_intro=1; path=/; SameSite=Lax";
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setShow(false); return; }
    const t = setTimeout(() => setShow(false), 2300);
    return () => clearTimeout(t);
  }, [skip]);
  return (
    <AnimatePresence>
      {show && (
        <motion.div key="intro" className="fixed inset-0 z-[100] grid place-items-center bg-[#10291F]" exit={{ opacity: 0 }} transition={{ duration: 0.6 }} role="status" aria-label="Loading">
          <div className="relative grid place-items-center">
            <motion.div className="absolute size-[420px] rounded-full" style={{ background: "radial-gradient(closest-side, rgba(201,167,91,0.28), transparent 70%)" }}
              initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: [0.5, 1.05, 0.95], opacity: [0, 1, 0.8] }} transition={{ duration: 2.2, ease: "easeOut" }} />
            <motion.div className="absolute size-[300px] rounded-full border border-[#C9A75B]/30" initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 1.2, delay: 0.2 }} />
            <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}>
              <LogoMark size={240} />
            </motion.div>
            <div className="absolute -bottom-14 h-px w-56 overflow-hidden bg-[#C9A75B]/15">
              <motion.div className="h-full w-1/3 bg-[#C9A75B]" initial={{ x: "-100%" }} animate={{ x: "300%" }} transition={{ duration: 1.6, ease: "easeInOut", repeat: 1 }} />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
