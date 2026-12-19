# Go-Live Checklist

Do these in order.

## 1. Accounts to create
1. **Domain + DNS** (e.g. fundamentals.yourdomain.com).
2. **Hosting**: Vercel (recommended) or any Node 20+ host. Add the domain.
3. **PostgreSQL**: Supabase / Neon / managed Postgres. Enable daily backups.
4. **Merchant of record**: Lemon Squeezy (or Paddle). Stripe does not onboard Moroccan merchants directly; a MoR sells on your behalf, handles VAT/tax and pays you out. Create a store, two subscription products (Pro $19.99, Premium $49.99 monthly) and note the variant IDs.
5. **AI provider**: Anthropic and/or OpenAI. Set a monthly spend cap.
6. **E-mail** (alerts): Resend, with a verified sending domain.
7. **Data providers**: Trading Economics (calendar), FRED (free), Finnhub (news + prices).
8. **Error monitoring** (optional): Sentry.

## 2. Environment variables (host dashboard)
`DATABASE_URL` · `NEXT_PUBLIC_SITE_URL` · `NEXT_PUBLIC_ACADEMY_URL` · `SUPPORT_EMAIL` · `ADMIN_EMAILS` · `CRON_SECRET` ·
`PAYMENT_PROVIDER=lemonsqueezy` (**never `sandbox` in production**) · `LEMONSQUEEZY_API_KEY` · `LEMONSQUEEZY_STORE_ID` · `LEMONSQUEEZY_VARIANT_PRO` · `LEMONSQUEEZY_VARIANT_PREMIUM` · `LEMONSQUEEZY_WEBHOOK_SECRET` ·
`AI_PROVIDER` · `ANTHROPIC_API_KEY` / `OPENAI_API_KEY` · optional `AI_MODEL_FAST`, `AI_MODEL_STRONG`, `AI_PROMPT_VERSION` ·
`TRADING_ECONOMICS_KEY` · `FRED_API_KEY` · `FINNHUB_KEY` · `RESEND_API_KEY` · `EMAIL_FROM`.
Full list with comments: `.env.example`.

## 3. Deploy
1. Push the repo, import into Vercel, set the variables.
2. Run migrations against production: `DATABASE_URL=… npx drizzle-kit push` (or apply `drizzle/*.sql`).
3. Place the official logo at `public/brand/mmt-logo.png` (unaltered).
4. In Lemon Squeezy, add the webhook `https://<domain>/api/webhooks/payments` with the signing secret, events `subscription_*`.
5. Schedule `GET /api/cron/alerts` every 5 minutes with header `Authorization: Bearer $CRON_SECRET` (Vercel Cron).
6. Register with an `ADMIN_EMAILS` address. Open Admin → Knowledge base and upload your documents; Admin → Content to publish analysis.

## 4. Slots to fill (see `DATA_SLOTS.md`)
Calendar · history · news · prices (keys) · market analysis per market × language · central banks · rate expectations · sentiment · currency strength · reports (daily/weekly/institutional) · news scenarios · patterns · correlation · country snapshot · risk · knowledge-base documents.

## 5. Verify before announcing
- [ ] `npx tsc --noEmit`, `npm run build`, `npx tsx --test tests/*.test.ts` all pass.
- [ ] `npx tsx src/ai/evals/run.ts` passes with the production model and prompts.
- [ ] A real test payment upgrades a test user; cancelling downgrades at period end; replaying a webhook changes nothing.
- [ ] Free user: calendar clamps to today, 4th AI question is refused, Pro pages show the upgrade prompt.
- [ ] Switch to Arabic: layout mirrors, no overflow, fonts load.
- [ ] Security headers present (securityheaders.com), HTTPS only, `PAYMENT_PROVIDER` is not `sandbox`.
- [ ] Legal page reviewed by counsel (terms, privacy, Law 09-08 / GDPR), support e-mail works.
- [ ] Lighthouse mobile ≥ 90 on `/` and `/markets`.
