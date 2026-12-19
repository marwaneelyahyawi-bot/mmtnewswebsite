// Generates DATA_SLOTS.md so the documented formats can never drift from the zod schemas.  npx tsx scripts/gen-data-slots.ts
import { writeFileSync } from "node:fs";
import { CONTENT_KINDS } from "../src/data/content-schemas";

const external = `# DATA_SLOTS.md

Every place where real data or content must be supplied. The UI is final: filling a slot never requires touching a page.
Slots return an empty result until filled, and each page shows a designed empty state (never invented numbers).

Marker in code: search for \`// DATA-SLOT:\`.

## A. External API slots (set an environment variable, nothing else)

| Slot | File | What to fill | Format | Suggested source | Plans |
|---|---|---|---|---|---|
| Economic calendar | \`src/data/providers/calendar.ts\` | Set \`TRADING_ECONOMICS_KEY\` (or implement another \`CalendarProvider\`) | \`CalendarEvent[]\` (\`src/data/types.ts\`): \`{id, at (ISO UTC), country (ISO-2), currency?, title, indicatorId?, importance 1-3, actual, forecast, previous}\` as printed strings | Trading Economics (paid, best coverage) · FMP (cheaper) · Finnhub (paid calendar) | Free: today only (enforced server-side) · Pro/Premium: any range |
| Indicator history | \`src/data/providers/history.ts\` | Set \`FRED_API_KEY\`; extend \`HISTORY_SERIES\` with \`indicator:COUNTRY → FRED series id\` | \`HistorySeries { indicatorId, country, unit, source, points: {date, value}[] }\` | FRED (free, US + OECD) · DBnomics (free) · Trading Economics historical (paid) | Pro, Premium |
| News | \`src/data/providers/news.ts\` | Set \`FINNHUB_KEY\` | \`NewsItem[] { id, title, source, url, publishedAt, summary?, tags? }\` | Finnhub (free tier) · Marketaux · FMP | Free (basic) · Premium (AI impact read) |
| Prices | \`src/data/providers/prices.ts\` | Set \`FINNHUB_KEY\`; symbols are the \`finnhub\` field in \`src/config/markets.ts\` | \`Record<slug, Quote { price, change, changePct, ts }>\` | Finnhub · Twelve Data · OANDA (forex/CFD) | All (display only) |

### Provider comparison (cost as of writing: confirm on vendor sites)

| Provider | Strengths | Weaknesses | Typical cost |
|---|---|---|---|
| Trading Economics | Full calendar with consensus, 150+ countries, history | Pricey, strict limits, licensing for redistribution | from ~$50/mo to $$$ |
| FRED | Free, reliable, official US/OECD series | No consensus/forecast, no real-time calendar | Free |
| Finnhub | News + quotes + some calendar, generous free tier | Forex/CFD quotes and calendar are on paid plans | Free → ~$50/mo |
| FMP | Cheap, broad (calendar, prices, news) | Data quality varies by country | ~$20–50/mo |

Caching: every provider call is cached in-process (\`src/data/cache.ts\`) with in-flight de-duplication, stale-on-error and timeouts; HTTP 429 and failures degrade to the last good value or to the designed error state. For several server instances, replace the Map with Redis.

## B. Content slots (paste JSON in **Admin → Content**, or insert into table \`contents\`)

Every document is validated by a zod schema when saved AND when read. Language-specific kinds need one row per language (\`en\`, \`fr\`, \`ar\`); the UI falls back to English.
Never paste invented figures: leave a slot empty and the page shows its empty state.
`;

const rows = Object.entries(CONTENT_KINDS).map(([k, d]) => `### \`${k}\`

- **Used by:** ${d.usedBy}
- **Key:** ${d.keyHint}${d.multi ? " (one row per key)" : ""}
- **Languages:** ${d.localized ? "one row per language (en / fr / ar)" : "language-neutral"}
- **Read by:** \`src/data/providers/analysis.ts\`

\`\`\`json
${JSON.stringify(d.example, null, 2)}
\`\`\`
`).join("\n");

const ai = `
## C. AI knowledge slots

| Slot | Where | What to fill | Format |
|---|---|---|---|
| Knowledge base | Admin → Knowledge base (\`/admin/knowledge\`) | Your own research, glossaries, methodology notes | PDF, Markdown or TXT (≤ 8 MB), chunked + embedded automatically; answers cite the document title |
| System prompts | \`src/ai/prompts/v1/*.md\` | Edit tone, rules, formats; copy to \`v2/\` and set \`AI_PROMPT_VERSION=v2\` to roll out | Markdown with \`{{language}}\`, \`{{plan}}\`, \`{{today}}\` variables |
| Evaluation set | \`src/ai/evals/cases.json\` | Add your real user questions and expected behaviours | \`{id, locale, question, expect}\`; run \`npx tsx src/ai/evals/run.ts\` |
| LLM key | \`.env\` | \`ANTHROPIC_API_KEY\` or \`OPENAI_API_KEY\` (+ \`AI_PROVIDER\`) | Never exposed to the browser |

Without an LLM key the assistant runs in retrieval-only mode: it answers from the built-in MMT library and your knowledge base, and states plainly when it has nothing. AI-only features (scenario simulator, reaction analysis, briefing, news impact) show a designed "engine unreachable" state until a key is set.
`;
writeFileSync("DATA_SLOTS.md", external + "\n" + rows + ai);
console.log("DATA_SLOTS.md written");
