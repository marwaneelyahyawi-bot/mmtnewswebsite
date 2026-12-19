// Knowledge Base: ingest (chunk → embed → store), retrieve (RAG), cite.
import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { kbChunks, kbDocuments } from "@/db/schema";
import { MIN_SCORE, embedTexts } from "./embeddings";
import { chunkText, cosine } from "./text";

export interface KbHit { title: string; ref: string; content: string; score: number }

export async function ingestDocument(input: { title: string; filename: string; mimeType: string; language: string; text: string; uploadedBy?: string }) {
  const chunks = chunkText(input.text);
  if (!chunks.length) throw new Error("empty_document");
  const { vectors, model } = await embedTexts(chunks);
  const [doc] = await db
    .insert(kbDocuments)
    .values({ title: input.title, filename: input.filename, mimeType: input.mimeType, language: input.language, chunkCount: chunks.length, uploadedBy: input.uploadedBy })
    .returning({ id: kbDocuments.id });
  for (let i = 0; i < chunks.length; i += 100) {
    await db.insert(kbChunks).values(chunks.slice(i, i + 100).map((content, j) => ({ documentId: doc.id, ordinal: i + j, content, embedding: vectors[i + j], embeddingModel: model })));
  }
  return { id: doc.id, chunks: chunks.length, model };
}

export async function retrieve(query: string, k = 4): Promise<KbHit[]> {
  const [{ count }] = await db.select({ count: sql<number>`count(*)::int` }).from(kbChunks);
  if (!count) return [];
  const { vectors, model } = await embedTexts([query]);
  const rows = await db
    .select({ id: kbChunks.id, content: kbChunks.content, ordinal: kbChunks.ordinal, embedding: kbChunks.embedding, title: kbDocuments.title, docId: kbDocuments.id })
    .from(kbChunks)
    .innerJoin(kbDocuments, eq(kbDocuments.id, kbChunks.documentId))
    .where(eq(kbChunks.embeddingModel, model))
    .limit(10_000); // TODO(scale): move to pgvector `ORDER BY embedding <=> $1 LIMIT k` (see MAINTENANCE.md)
  const min = MIN_SCORE[model] ?? 0.2;
  return rows
    .map((r) => ({ title: r.title, ref: `${r.docId}#${r.ordinal}`, content: r.content, score: cosine(vectors[0], r.embedding) }))
    .filter((r) => r.score >= min)
    .sort((a, b) => b.score - a.score)
    .slice(0, k);
}

export const listDocuments = () => db.select().from(kbDocuments).orderBy(desc(kbDocuments.createdAt));
export const deleteDocument = (id: string) => db.delete(kbDocuments).where(eq(kbDocuments.id, id));
