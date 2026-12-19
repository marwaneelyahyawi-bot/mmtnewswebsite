# Architecture and the 15 phases

Condensed record of the decisions taken in each phase (lead architect decisions; page and copy work followed the specs below).

1. **Idea and goal.** An *understanding* tool for fundamentals: every market page answers "what do the fundamentals say here, and why?". Not a chart tool, not a trade-call service.
2. **Audience.** Retail learners in Morocco, Algeria and the diaspora in Europe; beginners to intermediate; Arabic/Darija/French/English; mobile-first. Tone: calm and educational.
3. **Pages.** Public (landing, pricing, about, legal, auth); core (markets, market detail, calendar, indicators, news, impact, assistant); Pro (historical, sentiment, central banks, rate expectations, surprise, scenarios, reports, alerts, multi-country, strength, week-ahead); Premium (macro, correlation, simulator, reaction, institutional reports, patterns, interconnection, dashboards, briefing, API); account (profile, billing, preferences); admin (knowledge base, content). Each has its own route.
4. **Features.** See `CREATIVE_ADDITIONS.md`; plan gating in `src/config/entitlements.ts`.
5. **UI/UX.** Tokens in `globals.css` (deep green / gold / cream, light theme derived); Cormorant Garamond + Noto Naskh display, Inter + IBM Plex Sans Arabic text; logical CSS properties for real RTL mirroring; reduced-motion respected globally; focus rings, contrast-checked tokens; skeleton/empty/error/locked states for every data page.
6. **Content, images, logo.** The logo is only placed (`LogoMark`), never redrawn or recoloured; glow and reveal animate around it. No stock imagery: visuals are SVG/CSS.
7. **Tech stack.** Next.js App Router + TypeScript + Tailwind v4 + Framer Motion; PostgreSQL + Drizzle. *Deviations, with reasons:* (a) **custom lightweight i18n instead of next-intl**: locale in a cookie, copy colocated as `L(en, fr, ar)` so server and client share it with zero runtime dependency, and TypeScript flags any missing language; migration to next-intl is mechanical. (b) **Hand-written SVG charts instead of a chart library**: four chart types only, smaller bundle, full RTL/theme control. (c) **Own session auth** (scrypt + hashed DB session tokens + httpOnly cookies) instead of a third-party auth SaaS: roles/plans live in our DB and there is no vendor lock-in. (d) **Embeddings in `real[]` with JS cosine** because pgvector isn't installed on the target; schema and retrieval are written for a one-step move to pgvector. (e) Payments via a **merchant of record** (Lemon Squeezy; Paddle interchangeable) because Stripe doesn't onboard Moroccan merchants.
8. **Database.** `users, sessions, subscriptions, payment_events, usage_counters, rate_limits, user_prefs, alerts, notifications, dashboards, api_keys, kb_documents, kb_chunks, contents, ai_messages` (`src/db/schema.ts`; SQL in `drizzle/`).
9. **Frontend.** Built pixel-complete before data exists: every data page goes through `Resolve` (ok / empty / error) or `LockedPage`; `loading.tsx` skeletons; `error.tsx`.
10. **Backend.** Server components + server actions + guarded route handlers. `guard()` = origin check (CSRF) + auth + plan feature + per-user rate limit. Quotas via atomic `INSERT … ON CONFLICT … WHERE count < limit`.
11. **APIs and external services.** Provider interfaces per data type, cached, timeout-bound, stale-on-error (`DATA_SLOTS.md` has the cost/pros/cons table).
12. **Testing.** `tests/*.test.ts` (entitlements, compliance, retrieval, chunking, derived metrics, cache, webhooks, translations, banned words) and the AI evaluation harness.
13. **Debugging.** Strict TypeScript; errors logged without secrets or payloads; provider failures never crash pages.
14. **Optimization & security.** Server-rendered pages, minimal client JS, font self-hosting, security headers + CSP, sitemap/robots/metadata; scrypt passwords, hashed session tokens, login/register/API rate limiting, zod validation on every input, HMAC-verified idempotent payment webhooks, API keys stored hashed, account export/deletion for privacy compliance, secrets only in environment variables, no sensitive data in logs.
15. **Maintenance plan.** `MAINTENANCE.md`.

## Roles and handoffs
Architecture, design tokens, entitlements, AI layer, schema and review stay with the lead role; page, component and string work follows written specs (file paths, props, states, acceptance criteria). Any change to tokens or architecture goes through lead review.

## Known limitations
- Rate limiting and the cache are DB/in-process; use Redis if you scale to many instances.
- Embeddings are ranked in application code until you move to pgvector.
- Provider adapters (Trading Economics, FRED, Finnhub) are written from their public docs and need a live-key smoke test (`GO_LIVE.md`).
- Legal text is a sound starting point but must be reviewed by counsel.
