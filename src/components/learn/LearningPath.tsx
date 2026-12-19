"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Bar } from "@/components/motion";
import { Badge } from "@/components/ui/primitives";
import { Check } from "@/components/ui/icons";
import { L, type Tx } from "@/i18n";
import { useT } from "@/i18n/client";
import { cn } from "@/lib/utils";

export interface Module { id: string; title: Tx; desc: Tx; href: string; plan?: "pro" | "premium" }
export interface Level { id: string; title: Tx; goal: Tx; modules: Module[] }

export function LearningPath({ levels, academyUrl }: { levels: Level[]; academyUrl: string }) {
  const { t } = useT();
  const [done, setDone] = useState<string[]>([]);
  useEffect(() => { try { setDone(JSON.parse(localStorage.getItem("mmt_learn") ?? "[]")); } catch { /* ignore */ } }, []);
  const toggle = (id: string) => setDone((d) => { const n = d.includes(id) ? d.filter((x) => x !== id) : [...d, id]; localStorage.setItem("mmt_learn", JSON.stringify(n)); return n; });
  const total = levels.reduce((a, l) => a + l.modules.length, 0);
  return (
    <div>
      <div className="card mb-8 p-5"><div className="mb-2 flex justify-between text-sm"><span className="font-medium">{t(L("Your progress", "Votre progression", "تقدمك"))}</span><span className="num text-muted">{done.length}/{total}</span></div><Bar value={(done.length / total) * 100} /></div>
      <ol className="space-y-8">
        {levels.map((lv, i) => (
          <li key={lv.id}>
            <div className="mb-3 flex items-center gap-4"><span className="grid size-10 place-items-center rounded-full bg-gold font-semibold text-on-gold">{i + 1}</span><div><h2 className="font-display text-2xl font-semibold">{t(lv.title)}</h2><p className="text-sm text-muted">{t(lv.goal)}</p></div></div>
            <div className="ms-5 space-y-2 border-s border-line ps-8">
              {lv.modules.map((m) => (
                <div key={m.id} className="card flex items-center gap-4 p-4">
                  <button onClick={() => toggle(m.id)} role="checkbox" aria-checked={done.includes(m.id)} aria-label={t(m.title)} className={cn("grid size-7 shrink-0 place-items-center rounded-full border transition", done.includes(m.id) ? "border-gold bg-gold text-on-gold" : "border-line hover:border-gold")}>{done.includes(m.id) && <Check className="size-4" />}</button>
                  <div className="min-w-0 flex-1"><Link href={m.href} className="font-medium hover:text-gold">{t(m.title)}</Link><p className="text-xs text-muted">{t(m.desc)}</p></div>
                  {m.plan && <Badge tone="gold">{m.plan === "pro" ? "Pro" : "Premium"}</Badge>}
                </div>
              ))}
            </div>
          </li>
        ))}
      </ol>
      {academyUrl && <div className="card bg-grain mt-10 p-8 text-center"><h3 className="font-display text-2xl font-semibold">{t(L("Keep going with MMT Academy", "Continuez avec MMT Academy", "واصل مع أكاديمية MMT"))}</h3><p className="mx-auto mt-2 max-w-md text-sm text-muted">{t(L("Courses and live education from Moroccan Money Tree to go deeper.", "Des cours et formations en direct de Moroccan Money Tree pour aller plus loin.", "دورات وتعليم مباشر من Moroccan Money Tree للتعمق أكثر."))}</p><a href={academyUrl} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex h-11 items-center rounded-xl bg-gold px-5 text-sm font-medium text-on-gold">{t(L("Visit MMT Academy", "Visiter MMT Academy", "زيارة أكاديمية MMT"))}</a></div>}
    </div>
  );
}
