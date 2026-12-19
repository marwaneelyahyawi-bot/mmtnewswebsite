# MMT Fundamentals

A subscription platform for **fundamental analysis** by Moroccan Money Tree: pick a market (gold, EUR/USD, indices, oil…) and see what drives it, what the latest data says, what central banks are doing, what is coming next, and an AI explanation of how it connects. Arabic (full RTL mirroring), French and English. Educational only: no trade calls, ever.

## Setup in under 10 minutes

```bash
npm install
cp .env.example .env            # set DATABASE_URL (Postgres 14+)
npx drizzle-kit push            # creates all tables (migrations are in ./drizzle)
npm run dev                     # http://localhost:3000
```

1. **Logo:** save the official logo, exactly as provided, to `public/brand/mmt-logo.png`. It is placed untouched in the header, footer, 404 and intro; nothing recreates or edits it. (Until the file exists a neutral empty tile is shown.)
2. Register an account. Put your e-mail in `ADMIN_EMAILS` to get the admin role and Premium access.
3. Optional keys (all have designed empty states without them): see `GO_LIVE.md`.

Tests: `npx tsx --test tests/*.test.ts` · AI evaluation: `npx tsx src/ai/evals/run.ts` · Regenerate slot docs: `npx tsx scripts/gen-data-slots.ts`.

## What is inside

| Area | Where |
|---|---|
| Design tokens (dark + light, green/gold/cream) | `src/app/globals.css` |
| Entitlements: one config for UI, API and AI | `src/config/entitlements.ts` |
| Markets, drivers, central banks (add a market = one object) | `src/config/markets.ts` |
| Indicators library, glossary | `src/config/indicators.ts`, `glossary.ts` |
| i18n (AR/FR/EN, RTL) | `src/i18n/*`, strings colocated as `L(en, fr, ar)` |
| Data providers + content slots | `src/data/providers/*`, `DATA_SLOTS.md` |
| AI layer (routing, RAG, prompts, compliance, evals) | `src/ai/*` |
| Payments (provider-agnostic, Lemon Squeezy adapter) | `src/payments/*`, `src/app/api/billing`, `/api/webhooks/payments` |
| Auth, sessions, rate limits, guards | `src/lib/*` |
| Pages | `src/app/(marketing)`, `(auth)`, `(app)` |
| Schema + migrations | `src/db/schema.ts`, `drizzle/` |

## Plans and enforcement

Free $0 · Pro $19.99 · Premium $49.99. Gating is enforced **on the server**: pages render a locked preview (no protected data is fetched), API routes use `guard(req, {feature})`, and the AI layer enforces daily quotas atomically in Postgres (Free: 3 AI questions and 1 impact analysis per day) and routes Free to the fast model and Pro/Premium to the stronger one.

## More documents

`docs/ARCHITECTURE.md` (the 15 phases, stack justification, security) · `DATA_SLOTS.md` · `CREATIVE_ADDITIONS.md` · `MAINTENANCE.md` · `GO_LIVE.md`
