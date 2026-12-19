import type { Metadata } from "next";
import { KbUpload } from "@/components/admin/AdminForms";
import { Badge, Card, EmptyState, PageHeader, SectionTitle, btn } from "@/components/ui/primitives";
import { listDocuments } from "@/ai/kb";
import { llmConfigured } from "@/ai/llm";
import { PROMPT_VERSION } from "@/ai/prompts";
import { deleteKbAction } from "@/lib/admin-actions";
import { requireAdminPage } from "@/lib/admin-guard";
import { fmtDate } from "@/i18n";
import { getLocale } from "@/i18n/server";

export const metadata: Metadata = { title: "Knowledge base · Admin" };

export default async function KnowledgePage() {
  await requireAdminPage("/admin/knowledge");
  const locale = await getLocale();
  const docs = await listDocuments();
  return (
    <>
      <PageHeader eyebrow="Admin" title="Knowledge base" desc="Upload PDF or Markdown documents. They are split into chunks, embedded and retrieved by the AI assistant, which cites the document it used."
        actions={<><Badge tone={llmConfigured() ? "up" : "warn"}>LLM: {llmConfigured() ? "connected" : "no key (retrieval-only mode)"}</Badge><Badge>{process.env.OPENAI_API_KEY ? "embeddings: OpenAI" : "embeddings: local"}</Badge><Badge tone="gold">prompts {PROMPT_VERSION}</Badge></>} />
      <KbUpload />
      <SectionTitle title={`Documents (${docs.length})`} />
      {docs.length === 0 ? <EmptyState title="No documents yet" desc="Upload your first document above. The assistant will start citing it right away." /> : (
        <div className="space-y-2">{docs.map((d) => (
          <Card key={d.id} className="flex flex-wrap items-center gap-4 p-4"><div className="min-w-0 flex-1"><div className="font-medium">{d.title}</div><div className="text-xs text-faint">{d.filename} · {d.chunkCount} chunks · {d.language} · {fmtDate(d.createdAt, locale, { day: "numeric", month: "short", year: "numeric" })}</div></div>
            <form action={deleteKbAction.bind(null, d.id)}><button className={btn("outline", "sm")}>Delete</button></form></Card>))}</div>
      )}
    </>
  );
}
