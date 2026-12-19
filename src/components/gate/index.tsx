import type { ReactNode } from "react";
import Link from "next/link";
import { FEATURES, PLANS, requiredPlan, type FeatureId } from "@/config/entitlements";
import { getT } from "@/i18n/server";
import { ui } from "@/i18n/ui";
import { getViewer } from "@/lib/viewer";
import { btn, Badge, PageHeader } from "@/components/ui/primitives";
import { Lock, Sparkles } from "@/components/ui/icons";
import { GhostBars } from "@/components/ui/ghosts";

/** Tasteful upgrade prompt: never a dead end. Says what the feature does and what plan includes it. */
export async function UpgradePrompt({ feature, compact }: { feature: FeatureId; compact?: boolean }) {
  const { t } = await getT();
  const v = await getViewer();
  const need = requiredPlan(feature);
  const f = FEATURES[feature];
  return (
    <div className={`card relative overflow-hidden border-gold/30 text-center ${compact ? "p-6" : "p-8 sm:p-10"}`}>
      <div className="bg-grain pointer-events-none absolute inset-0 opacity-70" aria-hidden />
      <div className="relative">
        <div className="mx-auto mb-4 grid size-12 place-items-center rounded-2xl bg-gold-soft text-gold"><Lock className="size-5" aria-hidden /></div>
        <Badge tone="gold" className="mb-3"><Sparkles className="size-3" aria-hidden /> {t(ui.lockedTitle)} {t(PLANS[need].name)}</Badge>
        <h3 className="font-display text-2xl font-semibold">{t(f.name)}</h3>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">{t(f.blurb)} {t(ui.lockedDesc)}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/pricing" className={btn("primary")}>{t(ui.seePlans)} · {t(PLANS[need].name)} ${PLANS[need].priceUsd}{t(ui.perMonth)}</Link>
          {!v.user && <Link href={`/login`} className={btn("outline")}>{t(ui.signIn)}</Link>}
        </div>
      </div>
    </div>
  );
}

/** Full-page lock: header + blurred ghost preview + upgrade card. No protected data is ever rendered or fetched. */
export async function LockedPage({ feature, title, desc, ghost }: { feature: FeatureId; title: string; desc: string; ghost?: ReactNode }) {
  const { t } = await getT();
  return (
    <>
      <PageHeader eyebrow={t(PLANS[requiredPlan(feature)].name)} title={title} desc={desc} />
      <div className="relative">
        <div className="pointer-events-none select-none opacity-50 blur-[3px]" aria-hidden>{ghost ?? <div className="card p-8"><GhostBars /></div>}</div>
        <div className="absolute inset-0 grid place-items-center p-4"><div className="w-full max-w-xl"><UpgradePrompt feature={feature} /></div></div>
      </div>
    </>
  );
}

/** Inline lock for a section inside an otherwise accessible page (e.g. Market Detail). */
export async function LockedSection({ feature, title, ghost }: { feature: FeatureId; title: string; ghost?: ReactNode }) {
  return (
    <div className="card relative overflow-hidden">
      <div className="pointer-events-none select-none p-6 opacity-40 blur-[3px]" aria-hidden>
        <div className="mb-3 font-display text-xl">{title}</div>
        {ghost ?? <GhostBars />}
      </div>
      <div className="absolute inset-0 grid place-items-center bg-bg/40 p-4"><div className="w-full max-w-lg"><UpgradePrompt feature={feature} compact /></div></div>
    </div>
  );
}

export async function gateFeature(feature: FeatureId) {
  const v = await getViewer();
  return { v, allowed: v.can(feature) };
}
