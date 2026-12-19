"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { contents } from "@/db/schema";
import { CONTENT_KINDS, type ContentKind } from "@/data/content-schemas";
import { deleteDocument, ingestDocument } from "@/ai/kb";
import { isLocale } from "@/i18n";
import type { FormState } from "./auth-actions";
import { getViewer } from "./viewer";

async function requireAdmin() {
  const v = await getViewer();
  if (!v.user) redirect("/login");
  if (v.user.role !== "admin") redirect("/markets");
  return v.user;
}

export async function saveContentAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const kind = String(fd.get("kind")) as ContentKind;
  const def = CONTENT_KINDS[kind];
  if (!def) return { error: "invalid_input" };
  const key = String(fd.get("key") ?? "").trim().slice(0, 80) || "all";
  const locale = def.localized ? String(fd.get("locale")) : "all";
  if (def.localized && !isLocale(locale)) return { error: "invalid_input" };
  let payload: unknown;
  try { payload = JSON.parse(String(fd.get("payload") ?? "")); } catch { return { error: "invalid_json" }; }
  const parsed = def.schema.safeParse(payload);
  if (!parsed.success) return { error: "schema", message: parsed.error.issues.slice(0, 4).map((i) => `${i.path.join(".") || "(root)"}: ${i.message}`).join("\n") };
  await db.insert(contents).values({ kind, key, locale, payload: parsed.data }).onConflictDoUpdate({ target: [contents.kind, contents.key, contents.locale], set: { payload: parsed.data, updatedAt: new Date() } });
  revalidatePath("/", "layout");
  return { ok: true };
}
export async function deleteContentAction(id: string) {
  await requireAdmin();
  await db.delete(contents).where(eq(contents.id, id));
  revalidatePath("/admin/content");
}

export async function uploadKbAction(_: FormState, fd: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const file = fd.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "no_file" };
  if (file.size > 8 * 1024 * 1024) return { error: "too_large" };
  const name = file.name.toLowerCase();
  const language = isLocale(String(fd.get("language"))) ? String(fd.get("language")) : "en";
  const title = String(fd.get("title") ?? "").trim().slice(0, 160) || file.name;
  try {
    let text: string;
    if (name.endsWith(".pdf")) {
      const { extractText, getDocumentProxy } = await import("unpdf");
      const pdf = await getDocumentProxy(new Uint8Array(await file.arrayBuffer()));
      text = (await extractText(pdf, { mergePages: true })).text;
    } else if (name.endsWith(".md") || name.endsWith(".markdown") || name.endsWith(".txt")) {
      text = await file.text();
    } else return { error: "unsupported_type" };
    const r = await ingestDocument({ title, filename: file.name, mimeType: file.type || "text/plain", language, text, uploadedBy: admin.id });
    revalidatePath("/admin/knowledge");
    return { ok: true, message: `${r.chunks}` };
  } catch (e) {
    return { error: e instanceof Error && e.message === "empty_document" ? "empty_document" : "ingest_failed" };
  }
}
export async function deleteKbAction(id: string) {
  await requireAdmin();
  await deleteDocument(id);
  revalidatePath("/admin/knowledge");
}
