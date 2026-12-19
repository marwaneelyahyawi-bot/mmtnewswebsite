"use client";
import { useEffect, useRef, useState } from "react";
import { SITE } from "@/config/site";

/**
 * The official Moroccan Money Tree logo, placed EXACTLY as provided (public/brand/mmt-logo.png).
 * Rules: never recolour, redraw, stretch, crop or add effects to the image itself. Only scale it
 * proportionally (square) and give it clear space. Glows/reveals happen AROUND it, never on it.
 */
export function LogoMark({ size = 44, className = "" }: { size?: number; className?: string }) {
  const [missing, setMissing] = useState(false);
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (el && el.complete && el.naturalWidth === 0) setMissing(true);
  }, []);
  if (missing) {
    return <span role="img" aria-label="Moroccan Money Tree" style={{ width: size, height: size }} className={`inline-block shrink-0 rounded-[18%] bg-[#10291F] ring-1 ring-gold/30 ${className}`} />;
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img ref={ref} src={SITE.logoSrc} alt="Moroccan Money Tree" width={size} height={size} style={{ width: size, height: size }} onError={() => setMissing(true)} className={`shrink-0 rounded-[18%] ${className}`} draggable={false} />
  );
}

export function LogoLockup({ size = 44, className = "" }: { size?: number; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <LogoMark size={size} />
      <span className="leading-none">
        <span className="block text-[10px] font-semibold uppercase tracking-[0.28em] text-gold">MMT</span>
        <span className="font-display text-xl font-semibold">Fundamentals</span>
      </span>
    </span>
  );
}
