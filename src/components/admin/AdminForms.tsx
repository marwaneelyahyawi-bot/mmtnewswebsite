"use client";
import { useActionState, useState } from "react";
import { saveContentAction, uploadKbAction } from "@/lib/admin-actions";
import type { FormState } from "@/lib/auth-actions";
import { CONTENT_KINDS, CONTENT_KIND_IDS, type ContentKind } from "@/data/content-schemas";
import { LOCALES } from "@/i18n";
import { errorMessages } from "@/i18n/ui";
import { useT } from "@/i18n/client";
import { btn } from "@/components/ui/primitives";

const field = "h-11 w-full rounded-xl border border-line bg-surface-2/60 px-3 text-sm outline-none focus:border-gold";
const lbl = "mb-1.5 block text-xs font-medium text-muted";

function Feedback({ s }: { s: FormState }) {
  const { t } = useT();
  if (s.error) return <p role="alert" className="whitespace-pre-line rounded-lg border border-down/30 bg-down/10 p-3 text-sm text-down">{t(errorMessages[s.error as keyof typeof errorMessages] ?? errorMessages.invalid_input)} {s.message}</p>;
  if (s.ok) return <p role="status" className="rounded-lg border border-up/30 bg-up/10 p-3 text-sm text-up">OK {s.message ? `· ${s.message} chunks` : ""}</p>;
  return null;
}

export function KbUpload() {
  const [s, a, p] = useActionState<FormState, FormData>(uploadKbAction, {});
  return (
    <form action={a} className="card grid gap-4 p-5 md:grid-cols-[1fr_1fr_140px_auto] md:items-end">
      <div><label className={lbl} htmlFor="f">PDF / Markdown / TXT (≤ 8 MB)</label><input id="f" name="file" type="file" accept=".pdf,.md,.markdown,.txt" required className={`${field} pt-2.5`} /></div>
      <div><label className={lbl} htmlFor="t">Title</label><input id="t" name="title" maxLength={160} className={field} /></div>
      <div><label className={lbl} htmlFor="l">Language</label><select id="l" name="language" className={field}>{LOCALES.map((l) => <option key={l}>{l}</option>)}</select></div>
      <button disabled={p} className={btn("primary")}>{p ? "Indexing…" : "Upload & index"}</button>
      <div className="md:col-span-4"><Feedback s={s} /></div>
    </form>
  );
}

export function ContentEditor({ initialKind }: { initialKind: ContentKind }) {
  const [kind, setKind] = useState<ContentKind>(initialKind);
  const def = CONTENT_KINDS[kind];
  const [s, a, p] = useActionState<FormState, FormData>(saveContentAction, {});
  return (
    <form action={a} className="card space-y-4 p-5">
      <div className="grid gap-4 md:grid-cols-3">
        <div><label className={lbl} htmlFor="k">Kind</label><select id="k" name="kind" value={kind} onChange={(e) => setKind(e.target.value as ContentKind)} className={field}>{CONTENT_KIND_IDS.map((k) => <option key={k}>{k}</option>)}</select></div>
        <div><label className={lbl} htmlFor="key">Key ({def.keyHint})</label><input id="key" name="key" defaultValue={def.multi ? "" : "all"} key={kind} required className={field} /></div>
        {def.localized && <div><label className={lbl} htmlFor="loc">Language</label><select id="loc" name="locale" className={field}>{LOCALES.map((l) => <option key={l}>{l}</option>)}</select></div>}
      </div>
      <p className="text-xs text-faint">Used by: {def.usedBy}</p>
      <div><label className={lbl} htmlFor="p">JSON payload</label><textarea id="p" name="payload" key={kind} rows={14} dir="ltr" spellCheck={false} defaultValue={JSON.stringify(def.example, null, 2)} className="w-full rounded-xl border border-line bg-surface-2/60 p-3 font-mono text-xs outline-none focus:border-gold" /></div>
      <div className="flex items-center gap-4"><button disabled={p} className={btn("primary")}>Validate & save</button></div>
      <Feedback s={s} />
    </form>
  );
}
