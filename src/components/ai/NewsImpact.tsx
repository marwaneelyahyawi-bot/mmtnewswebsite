"use client";
import { useState } from "react";
import Link from "next/link";
import { Markdown } from "@/components/ui/Markdown";
import { Lock, Sparkles } from "@/components/ui/icons";
import { L } from "@/i18n";
import { useT } from "@/i18n/client";

export function NewsImpact({ headline, allowed }: { headline: string; allowed: boolean }) {
  const { t } = useT();
  const [busy, setBusy] = useState(false);
  const [text, setText] = useState<string | null>(null);
  const [err, setErr] = useState(false);
  if (!allowed) return <Link href="/pricing" className="inline-flex items-center gap-1.5 text-xs text-faint transition hover:text-gold"><Lock className="size-3" />{t(L("AI impact read · Premium", "Lecture d'impact IA · Premium", "قراءة الأثر بالذكاء الاصطناعي · بريميوم"))}</Link>;
  async function run() {
    setBusy(true); setErr(false);
    try {
      const r = await fetch("/api/ai/analyze", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ mode: "news", text: headline.slice(0, 600) }) });
      const j = (await r.json()) as { text?: string };
      if (!r.ok || !j.text) throw new Error();
      setText(j.text);
    } catch { setErr(true); } finally { setBusy(false); }
  }
  return (
    <div>
      {!text && <button onClick={run} disabled={busy} className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 px-3 py-1 text-xs text-gold transition hover:bg-gold-soft disabled:opacity-50"><Sparkles className="size-3" />{busy ? t(L("Reading…", "Lecture…", "جارٍ القراءة…")) : t(L("AI impact read", "Lecture d'impact IA", "قراءة الأثر بالذكاء الاصطناعي"))}</button>}
      {err && <p role="alert" className="mt-2 text-xs text-down">{t(L("The AI engine can't be reached right now.", "Le moteur IA est momentanément inaccessible.", "تعذّر الوصول إلى محرك الذكاء الاصطناعي حاليًا."))}</p>}
      {text && <div className="mt-3 rounded-xl border border-line bg-surface-2/50 p-4"><Markdown text={text} className="text-sm" /></div>}
    </div>
  );
}
