"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Markdown } from "@/components/ui/Markdown";
import { Badge, btn } from "@/components/ui/primitives";
import { Sparkles } from "@/components/ui/icons";
import { Bar } from "@/components/motion";
import { L } from "@/i18n";
import { useT } from "@/i18n/client";
import { ui } from "@/i18n/ui";
import { cn } from "@/lib/utils";

interface Msg { id: string; role: "user" | "assistant"; content: string; sources?: { title: string; ref: string }[] }

const SUGGESTIONS = [
  L("What is CPI and why does gold react to it?", "Qu'est-ce que l'IPC et pourquoi l'or y réagit-il ?", "ما هو مؤشر أسعار المستهلك ولماذا يتفاعل معه الذهب؟"),
  L("Explain hawkish vs dovish in simple words", "Expliquez restrictif vs accommodant simplement", "اشرح الفرق بين المتشدد والميّال للتيسير ببساطة"),
  L("Why does USD/JPY follow US yields?", "Pourquoi l'USD/JPY suit-il les rendements US ?", "لماذا يتبع زوج USD/JPY عوائد السندات الأمريكية؟"),
  L("شرح ليا بوضوح كيفاش كيأثر التضخم على الدولار؟", "Explique-moi en darija comment l'inflation influence le dollar", "شرح ليا بوضوح كيفاش كيأثر التضخم على الدولار؟"),
];

export function Chat({ initialQuestion, limit }: { initialQuestion?: string; limit: number | null }) {
  const { t } = useT();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState(initialQuestion ?? "");
  const [busy, setBusy] = useState(false);
  const [used, setUsed] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const end = useRef<HTMLDivElement>(null);
  const reached = limit !== null && used >= limit;

  useEffect(() => {
    fetch("/api/ai/chat").then((r) => r.json()).then((j: { messages?: Msg[]; used?: number }) => { setMsgs(j.messages ?? []); setUsed(j.used ?? 0); }).catch(() => undefined).finally(() => setLoaded(true));
  }, []);
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [msgs, busy]);

  async function send(text: string) {
    const q = text.trim();
    if (q.length < 2 || busy || reached) return;
    setInput(""); setErr(null); setBusy(true);
    setMsgs((m) => [...m, { id: `u${Date.now()}`, role: "user", content: q }]);
    try {
      const res = await fetch("/api/ai/chat", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ message: q }) });
      const j = (await res.json()) as { text?: string; sources?: { title: string; ref: string }[]; used?: number; error?: string };
      if (!res.ok || !j.text) { setErr(j.error ?? "server_error"); if (j.error === "limit_reached") setUsed(limit ?? 0); return; }
      setUsed(j.used ?? used + 1);
      setMsgs((m) => [...m, { id: `a${Date.now()}`, role: "assistant", content: j.text!, sources: j.sources }]);
    } catch { setErr("network"); } finally { setBusy(false); }
  }
  async function clear() { await fetch("/api/ai/chat", { method: "DELETE" }); setMsgs([]); }

  const errText: Record<string, ReturnType<typeof L>> = {
    ai_unavailable: L("The AI engine can't be reached right now. Your question was not counted; please try again shortly.", "Le moteur IA est momentanément inaccessible. Votre question n'a pas été comptée ; réessayez bientôt.", "تعذّر الوصول إلى محرك الذكاء الاصطناعي حاليًا. لم تُحتسب أسئلتك؛ حاول مجددًا بعد قليل."),
    rate_limited: L("Too many messages in a short time. Wait a minute.", "Trop de messages en peu de temps. Attendez une minute.", "رسائل كثيرة في وقت قصير. انتظر دقيقة."),
    limit_reached: L("You've used today's questions.", "Vous avez utilisé les questions du jour.", "استخدمت أسئلة اليوم."),
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
      <div className="card flex h-[calc(100dvh-15rem)] min-h-[480px] flex-col overflow-hidden">
        <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6" aria-live="polite">
          {loaded && msgs.length === 0 && (
            <div className="grid h-full place-items-center text-center">
              <div className="max-w-lg">
                <div className="mx-auto mb-4 grid size-14 place-items-center rounded-2xl bg-gold-soft text-gold"><Sparkles className="size-6" /></div>
                <h2 className="font-display text-3xl font-semibold">{t(L("Ask how the fundamentals connect", "Demandez comment les fondamentaux s'articulent", "اسأل كيف ترتبط الأساسيات"))}</h2>
                <p className="mt-2 text-sm text-muted">{t(L("In Arabic, Darija, French or English. If I don't have the data, I'll tell you.", "En arabe, darija, français ou anglais. Si je n'ai pas les données, je vous le dirai.", "بالعربية أو الدارجة أو الفرنسية أو الإنجليزية. وإن لم تتوفر لديّ البيانات سأخبرك."))}</p>
                <div className="mt-6 grid gap-2 sm:grid-cols-2">{SUGGESTIONS.map((s) => <button key={s.en} onClick={() => send(t(s))} className="rounded-xl border border-line p-3 text-start text-sm text-muted transition hover:border-gold/60 hover:bg-gold-soft hover:text-fg">{t(s)}</button>)}</div>
              </div>
            </div>
          )}
          {msgs.map((m) => (
            <motion.div key={m.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
              <div className={cn("max-w-[88%] rounded-2xl px-4 py-3", m.role === "user" ? "bg-gold text-on-gold" : "border border-line bg-surface-2/60")}>
                {m.role === "user" ? <p className="whitespace-pre-wrap text-[15px]">{m.content}</p> : <Markdown text={m.content} />}
                {m.sources && m.sources.length > 0 && (
                  <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-line pt-3 text-[11px] text-faint"><span>{t(ui.sources)}:</span>
                    {m.sources.map((s) => s.ref.startsWith("/") ? <Link key={s.ref} href={s.ref} className="rounded-full border border-line px-2 py-0.5 hover:border-gold hover:text-gold">{s.title}</Link> : <span key={s.ref} className="rounded-full border border-line px-2 py-0.5">{s.title}</span>)}</div>
                )}
              </div>
            </motion.div>
          ))}
          {busy && <div className="flex gap-1.5 px-2" role="status" aria-label="typing">{[0, 1, 2].map((i) => <span key={i} className="size-2 rounded-full bg-gold" style={{ animation: `float-y 1s ease-in-out ${i * 0.15}s infinite` }} />)}</div>}
          {err && <p role="alert" className="rounded-xl border border-down/30 bg-down/10 p-3 text-sm text-down">{errText[err] ? t(errText[err]) : t(ui.errorDesc)}</p>}
          <div ref={end} />
        </div>
        {reached ? (
          <div className="border-t border-line bg-gold-soft p-5 text-center">
            <p className="font-medium">{t(L("You've used your 3 free questions today.", "Vous avez utilisé vos 3 questions gratuites du jour.", "استخدمت أسئلتك الثلاثة المجانية اليوم."))}</p>
            <p className="mt-1 text-sm text-muted">{t(L("They renew tomorrow. Pro gives unlimited questions and deeper analysis.", "Elles se renouvellent demain. Pro offre des questions illimitées et une analyse plus poussée.", "تتجدد غدًا. برو يمنحك أسئلة غير محدودة وتحليلًا أعمق."))}</p>
            <Link href="/pricing" className={`${btn("primary", "sm")} mt-3`}>{t(ui.seePlans)}</Link>
          </div>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); void send(input); }} className="flex items-end gap-2 border-t border-line p-3">
            <textarea value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void send(input); } }} rows={1} maxLength={1500}
              aria-label={t(L("Your question", "Votre question", "سؤالك"))} placeholder={t(L("Ask about an indicator, a central bank or a market…", "Posez une question sur un indicateur, une banque centrale ou un marché…", "اسأل عن مؤشر أو بنك مركزي أو سوق…"))}
              className="max-h-40 min-h-11 flex-1 resize-none rounded-xl border border-line bg-surface-2/60 px-4 py-3 text-sm outline-none focus:border-gold" />
            <button disabled={busy || input.trim().length < 2} className={btn("primary")}>{t(L("Send", "Envoyer", "إرسال"))}</button>
          </form>
        )}
      </div>

      <aside className="space-y-4">
        <div className="card p-5">
          <div className="mb-2 flex items-center justify-between text-sm"><span className="font-medium">{t(L("Daily questions", "Questions du jour", "أسئلة اليوم"))}</span><Badge tone={limit === null ? "gold" : "muted"}>{limit === null ? "∞" : `${Math.min(used, limit)}/${limit}`}</Badge></div>
          {limit !== null ? <Bar value={(used / limit) * 100} tone={reached ? "down" : "gold"} /> : <p className="text-xs text-muted">{t(L("Unlimited on your plan.", "Illimité avec votre offre.", "غير محدود في باقتك."))}</p>}
        </div>
        <div className="card p-5 text-xs leading-relaxed text-muted"><strong className="mb-1 block text-fg">{t(L("How it answers", "Comment il répond", "كيف يجيب"))}</strong>{t(L("Answers come from the MMT knowledge base and are cited. When data is missing, the assistant says so instead of guessing. It never gives trade calls.", "Les réponses viennent de la base de connaissances MMT et sont citées. Quand des données manquent, l'assistant le dit au lieu de deviner. Il ne donne jamais d'appels de trading.", "تأتي الإجابات من قاعدة معرفة MMT ومعها مصادرها. وحين تغيب البيانات يقول المساعد ذلك بدل التخمين. ولا يعطي نداءات تداول أبدًا."))}</div>
        {msgs.length > 0 && <button onClick={clear} className={`${btn("ghost", "sm")} w-full`}>{t(L("Clear conversation", "Effacer la conversation", "مسح المحادثة"))}</button>}
      </aside>
    </div>
  );
}
