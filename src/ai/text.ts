// Pure text/vector helpers (no I/O; unit-tested).

/** Split text into overlapping chunks, preferring paragraph then sentence boundaries. */
export function chunkText(text: string, size = 900, overlap = 120): string[] {
  const clean = text.replace(/\r/g, "").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  if (!clean) return [];
  const paras = clean.split(/\n\n+/);
  const chunks: string[] = [];
  let cur = "";
  const push = () => { if (cur.trim()) chunks.push(cur.trim()); };
  for (const p of paras) {
    if (p.length > size) {
      push(); cur = "";
      const sentences = p.split(/(?<=[.!?؟。])\s+/);
      let buf = "";
      for (const s of sentences) {
        if ((buf + " " + s).length > size && buf) { chunks.push(buf.trim()); buf = buf.slice(-overlap) + " " + s; } else buf += (buf ? " " : "") + s;
        while (buf.length > size * 1.5) { chunks.push(buf.slice(0, size)); buf = buf.slice(size - overlap); }
      }
      if (buf.trim()) chunks.push(buf.trim());
      continue;
    }
    if ((cur + "\n\n" + p).length > size && cur) { push(); cur = cur.slice(-overlap) + "\n\n" + p; } else cur += (cur ? "\n\n" : "") + p;
  }
  push();
  return chunks;
}

const DIM = 384;
const norm = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[\u064B-\u065F\u0670\u0640\u0300-\u036f]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه");
function fnv(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export const LOCAL_EMBED_MODEL = "local-hash-v1";

/** Deterministic hashed bag-of-words + char-trigram embedding. Works offline and across AR/FR/EN. */
export function hashEmbed(text: string): number[] {
  const v = new Array<number>(DIM).fill(0);
  const toks = norm(text).split(/[^\p{L}\p{N}]+/u).filter((t) => t.length > 1);
  const add = (f: string, w: number) => { const h = fnv(f); v[h % DIM] += (h & 0x80000000 ? -1 : 1) * w; };
  toks.forEach((t, i) => {
    add("u:" + t, 1);
    if (i > 0) add("b:" + toks[i - 1] + "_" + t, 0.7);
    if (t.length > 4) for (let j = 0; j <= t.length - 3; j++) add("t:" + t.slice(j, j + 3), 0.25);
  });
  const n = Math.sqrt(v.reduce((a, b) => a + b * b, 0)) || 1;
  return v.map((x) => x / n);
}
export function cosine(a: ArrayLike<number>, b: ArrayLike<number>) {
  if (a.length !== b.length) return 0;
  let d = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) { d += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; }
  return na && nb ? d / Math.sqrt(na * nb) : 0;
}
