import "server-only";
import { and, desc, eq, inArray, like } from "drizzle-orm";
import { db } from "@/db";
import { contents } from "@/db/schema";
import type { Locale } from "@/i18n";
import { CONTENT_KINDS, type ContentKind, type ContentOf } from "../content-schemas";

// DATA-SLOT: generic content store (table `contents`). Rows are written from Admin → Content (validated by
// the zod schema of each kind) or by your own import script. Readers below re-validate every row, so
// malformed content is skipped instead of crashing a page. Format per kind: see DATA_SLOTS.md.

const fallbackOrder = (l: Locale): string[] => [l, "en", "fr", "ar", "all"];

export async function readContent<K extends ContentKind>(kind: K, key: string, locale: Locale): Promise<ContentOf<K> | null> {
  const def = CONTENT_KINDS[kind];
  const rows = await db.select().from(contents).where(and(eq(contents.kind, kind), eq(contents.key, key), inArray(contents.locale, def.localized ? ["en", "fr", "ar"] : ["all"])));
  for (const l of def.localized ? fallbackOrder(locale) : ["all"]) {
    const row = rows.find((r) => r.locale === l);
    if (!row) continue;
    const parsed = def.schema.safeParse(row.payload);
    if (parsed.success) return parsed.data as ContentOf<K>;
  }
  return null;
}

export async function listContent<K extends ContentKind>(kind: K, locale: Locale, opts: { prefix?: string; limit?: number } = {}): Promise<{ key: string; data: ContentOf<K> }[]> {
  const def = CONTENT_KINDS[kind];
  const rows = await db
    .select()
    .from(contents)
    .where(and(eq(contents.kind, kind), opts.prefix ? like(contents.key, `${opts.prefix}%`) : undefined))
    .orderBy(desc(contents.key))
    .limit((opts.limit ?? 30) * 3);
  const byKey = new Map<string, typeof rows>();
  for (const r of rows) (byKey.get(r.key) ?? byKey.set(r.key, []).get(r.key)!).push(r);
  const out: { key: string; data: ContentOf<K> }[] = [];
  for (const [key, rs] of byKey) {
    for (const l of def.localized ? fallbackOrder(locale) : ["all"]) {
      const row = rs.find((r) => r.locale === l);
      const parsed = row && def.schema.safeParse(row.payload);
      if (parsed && parsed.success) { out.push({ key, data: parsed.data as ContentOf<K> }); break; }
    }
  }
  return out.slice(0, opts.limit ?? 30);
}
