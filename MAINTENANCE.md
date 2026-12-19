# Maintenance Guide

## Add a market
1. Open `src/config/markets.ts`, append an object to `MARKETS` (slug, symbol, category, currencies, centralBanks, overview, up to 3 `drivers` as `[driverId, explanation]`, indicators, related, optional `finnhub` symbol). Provide EN/FR/AR text with `L(en, fr, ar)`.
2. New driver? add it to `DRIVERS` (title + related indicator ids).
3. `npx tsx --test tests/*.test.ts` verifies translations, references and the banned-word rule. The market appears in the hub, ticker, palette, sitemap, assistant library and AI runner automatically.

## Add an indicator
Append to `INDICATORS` in `src/config/indicators.ts` (name, simple, detail, why, reading in 3 languages, `match` keywords that link calendar events to it, optional `fred` series for Historical Data). It is available at `/indicators/<id>`, in the AI library and in alerts.

## Add a language
1. Add the code to `LOCALES` and `LOCALE_META` in `src/i18n/index.ts` (and `isRtl` if right-to-left).
2. Extend the `Tx` shape: TypeScript then lists every missing string (`L(en, fr, ar)` becomes a 4th argument, or move to an object). Add a prompt language label in `src/ai/engine.ts` (`LANG`).
3. Add a font that covers the script in `src/app/layout.tsx`.

## Change plans and limits
Only `src/config/entitlements.ts`: features per plan, daily limits, prices. UI, API guards and AI routing follow.

## Publish content
Admin → Content (analysis, sentiment, central banks, reports…) and Admin → Knowledge base (documents for the AI). Formats in `DATA_SLOTS.md`.

## Prompts and AI quality
Edit `src/ai/prompts/v1/*.md` or copy to `v2` and set `AI_PROMPT_VERSION`. Add cases to `src/ai/evals/cases.json` and run `npx tsx src/ai/evals/run.ts` before every prompt or model change. Changing the embedding provider (adding `OPENAI_API_KEY`): re-upload documents; chunks remember their embedding model and are only compared with the same model.

## Move vector search to pgvector (scale)
When the knowledge base exceeds ~10k chunks: `CREATE EXTENSION vector;`, change `kb_chunks.embedding` to `vector(1536)` (or 384 for the local model), add an HNSW index, and replace the JS ranking in `retrieve()` (`src/ai/kb.ts`) with `ORDER BY embedding <=> $1 LIMIT k`.

## Add a payment provider (e.g. Paddle)
Implement `PaymentProvider` (`createCheckout`, `portalUrl`, `parseWebhook` returning a `NormalizedEvent`) in `src/payments/`, return it from `getProvider()`. Webhook route, idempotency table and plan application are shared.

## Routine
- Weekly: check provider quotas and error logs; run the evaluation set.
- Monthly: `npm audit`, update dependencies, review rate-limit and AI cost metrics.
- Per release: `npx tsc --noEmit && npm run build && npx tsx --test tests/*.test.ts`.
- Backups: enable daily Postgres backups with 7+ days retention; test a restore quarterly.
