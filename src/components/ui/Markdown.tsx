import { Fragment, type ReactNode } from "react";

// Tiny, safe markdown renderer (no HTML injection): headings, lists, bold, italics, [n] citations.
function inline(s: string): ReactNode[] {
  return s.split(/(\*\*[^*]+\*\*|_[^_]+_|\[\d+\])/g).map((p, i) => {
    if (/^\*\*[^*]+\*\*$/.test(p)) return <strong key={i} className="font-semibold text-fg">{p.slice(2, -2)}</strong>;
    if (/^_[^_]+_$/.test(p)) return <em key={i}>{p.slice(1, -1)}</em>;
    if (/^\[\d+\]$/.test(p)) return <sup key={i} className="ms-0.5 text-[10px] font-semibold text-gold">{p}</sup>;
    return <Fragment key={i}>{p}</Fragment>;
  });
}

export function Markdown({ text, className = "" }: { text: string; className?: string }) {
  const lines = text.split("\n");
  const out: ReactNode[] = [];
  let list: string[] = [];
  const flush = () => {
    if (list.length) out.push(<ul key={`l${out.length}`} className="my-2 list-disc space-y-1 ps-5 marker:text-gold">{list.map((x, i) => <li key={i}>{inline(x)}</li>)}</ul>);
    list = [];
  };
  lines.forEach((raw, idx) => {
    const l = raw.trim();
    if (/^[-*•]\s+/.test(l)) { list.push(l.replace(/^[-*•]\s+/, "")); return; }
    if (/^\d+\.\s+/.test(l)) { list.push(l.replace(/^\d+\.\s+/, "")); return; }
    flush();
    if (!l) return;
    if (/^#{1,4}\s+/.test(l)) out.push(<h3 key={idx} className="mb-1 mt-5 font-display text-xl font-semibold text-gold first:mt-0">{inline(l.replace(/^#{1,4}\s+/, ""))}</h3>);
    else out.push(<p key={idx} className="my-2">{inline(l)}</p>);
  });
  flush();
  return <div className={`text-[15px] leading-relaxed text-fg/90 ${className}`}>{out}</div>;
}

/** Split an AI answer into sections by "### " headings (used by the scenario simulator). */
export function splitSections(text: string): { heading: string; body: string }[] {
  const parts = text.split(/^###\s+/m).filter(Boolean);
  if (parts.length < 2) return [];
  return parts.map((p) => { const [h, ...rest] = p.split("\n"); return { heading: h.trim(), body: rest.join("\n").trim() }; });
}
