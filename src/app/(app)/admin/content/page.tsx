import type { Metadata } from "next";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { contents } from "@/db/schema";
import { ContentEditor } from "@/components/admin/AdminForms";
import { Badge, Card, PageHeader, SectionTitle, btn } from "@/components/ui/primitives";
import { CONTENT_KINDS, CONTENT_KIND_IDS, type ContentKind } from "@/data/content-schemas";
import { deleteContentAction } from "@/lib/admin-actions";
import { requireAdminPage } from "@/lib/admin-guard";

export const metadata: Metadata = { title: "Content · Admin" };

export default async function AdminContentPage({ searchParams }: { searchParams: Promise<{ kind?: string }> }) {
  await requireAdminPage("/admin/content");
  const { kind } = await searchParams;
  const initial = (CONTENT_KIND_IDS as string[]).includes(kind ?? "") ? (kind as ContentKind) : "market_analysis";
  const rows = await db.select().from(contents).orderBy(desc(contents.updatedAt)).limit(100);
  return (
    <>
      <PageHeader eyebrow="Admin" title="Content slots" desc="Paste analysis, sentiment, central bank data and reports as JSON. Every document is validated against its schema before saving, so pages can never break. Formats: DATA_SLOTS.md." />
      <ContentEditor initialKind={initial} />
      <SectionTitle title={`Published content (${rows.length})`} />
      <div className="space-y-2">{rows.map((r) => (
        <Card key={r.id} className="flex flex-wrap items-center gap-3 p-3.5"><Badge tone="gold">{r.kind}</Badge><span className="font-medium">{r.key}</span><Badge>{r.locale}</Badge><span className="text-xs text-faint">{CONTENT_KINDS[r.kind as ContentKind]?.usedBy}</span>
          <form action={deleteContentAction.bind(null, r.id)} className="ms-auto"><button className={btn("ghost", "sm")}>Delete</button></form></Card>))}</div>
    </>
  );
}
