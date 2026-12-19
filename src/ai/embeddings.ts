// Embedding provider. OpenAI when OPENAI_API_KEY is set, otherwise a deterministic local embedding
// (works offline, good enough for small private knowledge bases). Chunks remember their model, and
// retrieval only compares vectors produced by the same model.
import { LOCAL_EMBED_MODEL, hashEmbed } from "./text";

export const OPENAI_EMBED_MODEL = "openai:text-embedding-3-small";
export const MIN_SCORE: Record<string, number> = { [LOCAL_EMBED_MODEL]: 0.16, [OPENAI_EMBED_MODEL]: 0.3 };

export async function embedTexts(texts: string[]): Promise<{ vectors: number[][]; model: string }> {
  const key = process.env.OPENAI_API_KEY;
  if (key && texts.length) {
    try {
      const out: number[][] = [];
      for (let i = 0; i < texts.length; i += 64) {
        const res = await fetch("https://api.openai.com/v1/embeddings", {
          method: "POST",
          headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
          body: JSON.stringify({ model: "text-embedding-3-small", input: texts.slice(i, i + 64) }),
        });
        if (!res.ok) throw new Error(`embed_${res.status}`);
        const j = (await res.json()) as { data: { embedding: number[] }[] };
        out.push(...j.data.map((d) => d.embedding));
      }
      return { vectors: out, model: OPENAI_EMBED_MODEL };
    } catch {
      /* fall through to the local model */
    }
  }
  return { vectors: texts.map(hashEmbed), model: LOCAL_EMBED_MODEL };
}
