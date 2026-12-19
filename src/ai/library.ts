// Built-in "MMT Library": the educational content shipped with the platform (indicators, glossary,
// markets), searchable by the assistant. It makes the assistant useful and grounded from day one,
// even before any custom document is uploaded.
import { GLOSSARY } from "@/config/glossary";
import { INDICATORS } from "@/config/indicators";
import { DRIVERS, MARKETS } from "@/config/markets";
import { tx, type Locale } from "@/i18n";
import { cosine, hashEmbed } from "./text";

export interface LibEntry { title: string; ref: string; content: string; vec: number[] }
const memo = new Map<Locale, LibEntry[]>();

function build(l: Locale): LibEntry[] {
  const e: Omit<LibEntry, "vec">[] = [];
  for (const i of INDICATORS) e.push({ title: `${tx(i.name, l)} (${i.short})`, ref: `/indicators/${i.id}`, content: [tx(i.name, l), tx(i.simple, l), tx(i.detail, l), tx(i.why, l), tx(i.reading, l)].join("\n") });
  for (const g of GLOSSARY) e.push({ title: tx(g.term, l), ref: `/glossary#${g.id}`, content: `${tx(g.term, l)}: ${tx(g.def, l)}` });
  for (const m of MARKETS) {
    const drivers = m.drivers.map(([id, why]) => `${tx(DRIVERS[id].title, l)}: ${tx(why, l)}`).join("\n");
    e.push({ title: `${m.symbol} · ${tx(m.name, l)}`, ref: `/markets/${m.slug}`, content: `${m.symbol} ${tx(m.name, l)}\n${tx(m.overview, l)}\n${drivers}` });
  }
  return e.map((x) => ({ ...x, vec: hashEmbed((x.title + "\n").repeat(4) + x.content) }));
}

export function searchLibrary(query: string, l: Locale, k = 3, min = 0.14) {
  let lib = memo.get(l);
  if (!lib) memo.set(l, (lib = build(l)));
  const q = hashEmbed(query);
  return lib
    .map((x) => ({ title: x.title, ref: x.ref, content: x.content, score: cosine(q, x.vec) }))
    .filter((x) => x.score >= min)
    .sort((a, b) => b.score - a.score)
    .slice(0, k);
}
