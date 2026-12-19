# DATA_SLOTS.md

Every place where real data or content must be supplied. The UI is final: filling a slot never requires touching a page.
Slots return an empty result until filled, and each page shows a designed empty state (never invented numbers).

Marker in code: search for `// DATA-SLOT:`.

## A. External API slots (set an environment variable, nothing else)

| Slot | File | What to fill | Format | Suggested source | Plans |
|---|---|---|---|---|---|
| Economic calendar | `src/data/providers/calendar.ts` | Set `TRADING_ECONOMICS_KEY` (or implement another `CalendarProvider`) | `CalendarEvent[]` (`src/data/types.ts`): `{id, at (ISO UTC), country (ISO-2), currency?, title, indicatorId?, importance 1-3, actual, forecast, previous}` as printed strings | Trading Economics (paid, best coverage) · FMP (cheaper) · Finnhub (paid calendar) | Free: today only (enforced server-side) · Pro/Premium: any range |
| Indicator history | `src/data/providers/history.ts` | Set `FRED_API_KEY`; extend `HISTORY_SERIES` with `indicator:COUNTRY → FRED series id` | `HistorySeries { indicatorId, country, unit, source, points: {date, value}[] }` | FRED (free, US + OECD) · DBnomics (free) · Trading Economics historical (paid) | Pro, Premium |
| News | `src/data/providers/news.ts` | Set `FINNHUB_KEY` | `NewsItem[] { id, title, source, url, publishedAt, summary?, tags? }` | Finnhub (free tier) · Marketaux · FMP | Free (basic) · Premium (AI impact read) |
| Prices | `src/data/providers/prices.ts` | Set `FINNHUB_KEY`; symbols are the `finnhub` field in `src/config/markets.ts` | `Record<slug, Quote { price, change, changePct, ts }>` | Finnhub · Twelve Data · OANDA (forex/CFD) | All (display only) |

### Provider comparison (cost as of writing: confirm on vendor sites)

| Provider | Strengths | Weaknesses | Typical cost |
|---|---|---|---|
| Trading Economics | Full calendar with consensus, 150+ countries, history | Pricey, strict limits, licensing for redistribution | from ~$50/mo to $$$ |
| FRED | Free, reliable, official US/OECD series | No consensus/forecast, no real-time calendar | Free |
| Finnhub | News + quotes + some calendar, generous free tier | Forex/CFD quotes and calendar are on paid plans | Free → ~$50/mo |
| FMP | Cheap, broad (calendar, prices, news) | Data quality varies by country | ~$20–50/mo |

Caching: every provider call is cached in-process (`src/data/cache.ts`) with in-flight de-duplication, stale-on-error and timeouts; HTTP 429 and failures degrade to the last good value or to the designed error state. For several server instances, replace the Map with Redis.

## B. Content slots (paste JSON in **Admin → Content**, or insert into table `contents`)

Every document is validated by a zod schema when saved AND when read. Language-specific kinds need one row per language (`en`, `fr`, `ar`); the UI falls back to English.
Never paste invented figures: leave a slot empty and the page shows its empty state.

### `market_analysis`

- **Used by:** Pro / Free (bias + AI summary on Market Detail)
- **Key:** market slug, e.g. xau-usd (one row per key)
- **Languages:** one row per language (en / fr / ar)
- **Read by:** `src/data/providers/analysis.ts`

```json
{
  "bias": "neutral",
  "reasoning": "…why, framed as education…",
  "summary": "…",
  "cbStance": "…",
  "updatedAt": "2026-01-01T09:00:00Z"
}
```

### `sentiment`

- **Used by:** Pro: Market Sentiment
- **Key:** all
- **Languages:** language-neutral
- **Read by:** `src/data/providers/analysis.ts`

```json
{
  "items": [
    {
      "marketSlug": "xau-usd",
      "score": 20,
      "note": "…"
    }
  ],
  "updatedAt": "2026-01-01T09:00:00Z"
}
```

### `central_banks`

- **Used by:** Pro: Central Banks + Market Detail
- **Key:** all
- **Languages:** one row per language (en / fr / ar)
- **Read by:** `src/data/providers/analysis.ts`

```json
{
  "banks": [
    {
      "id": "fed",
      "policyRate": 4.5,
      "stance": "neutral",
      "nextMeeting": "2026-01-01T09:00:00Z",
      "analysis": "…"
    }
  ],
  "updatedAt": "2026-01-01T09:00:00Z"
}
```

### `rate_expectations`

- **Used by:** Pro: Rate Expectations / Premium: policy forecasting
- **Key:** all
- **Languages:** language-neutral
- **Read by:** `src/data/providers/analysis.ts`

```json
{
  "banks": [
    {
      "id": "fed",
      "meetings": [
        {
          "date": "2026-01-01T09:00:00Z",
          "cut": 30,
          "hold": 65,
          "hike": 5,
          "impliedRate": 4.4
        }
      ],
      "policyPath": [
        {
          "date": "2026-01-01T09:00:00Z",
          "rate": 4.25
        }
      ]
    }
  ],
  "updatedAt": "2026-01-01T09:00:00Z"
}
```

### `currency_strength`

- **Used by:** Pro: Currency Strength Scorecard
- **Key:** all
- **Languages:** language-neutral
- **Read by:** `src/data/providers/analysis.ts`

```json
{
  "currencies": [
    {
      "code": "USD",
      "overall": 60,
      "axes": {
        "rates": 70,
        "inflation": 55,
        "growth": 60,
        "labour": 58,
        "sentiment": 50,
        "surprise": 62
      }
    }
  ],
  "updatedAt": "2026-01-01T09:00:00Z"
}
```

### `report_daily`

- **Used by:** Pro: Reports (daily)
- **Key:** YYYY-MM-DD (one row per key)
- **Languages:** one row per language (en / fr / ar)
- **Read by:** `src/data/providers/analysis.ts`

```json
{
  "title": "Daily briefing",
  "summary": "…",
  "publishedAt": "2026-01-01T09:00:00Z",
  "sections": [
    {
      "heading": "…",
      "body": "…"
    }
  ],
  "sources": [
    "…"
  ]
}
```

### `report_weekly`

- **Used by:** Pro: Reports (weekly)
- **Key:** YYYY-Www, e.g. 2026-W03 (one row per key)
- **Languages:** one row per language (en / fr / ar)
- **Read by:** `src/data/providers/analysis.ts`

```json
{
  "title": "Weekly outlook",
  "publishedAt": "2026-01-01T09:00:00Z",
  "sections": [
    {
      "heading": "…",
      "body": "…"
    }
  ]
}
```

### `report_institutional`

- **Used by:** Premium: Institutional Reports
- **Key:** slug, e.g. 2026-q1-macro (one row per key)
- **Languages:** one row per language (en / fr / ar)
- **Read by:** `src/data/providers/analysis.ts`

```json
{
  "title": "Quarterly macro review",
  "publishedAt": "2026-01-01T09:00:00Z",
  "sections": [
    {
      "heading": "…",
      "body": "…"
    }
  ],
  "sources": [
    "…"
  ]
}
```

### `news_scenario`

- **Used by:** Pro: News Scenarios
- **Key:** slug, e.g. 2026-01-cpi-hot (one row per key)
- **Languages:** one row per language (en / fr / ar)
- **Read by:** `src/data/providers/analysis.ts`

```json
{
  "headline": "…",
  "context": "…",
  "base": "…",
  "upside": "…",
  "downside": "…",
  "markets": [
    "xau-usd"
  ],
  "publishedAt": "2026-01-01T09:00:00Z"
}
```

### `patterns`

- **Used by:** Premium: Pattern Recognition
- **Key:** all
- **Languages:** one row per language (en / fr / ar)
- **Read by:** `src/data/providers/analysis.ts`

```json
{
  "items": [
    {
      "id": "p1",
      "title": "…",
      "description": "…",
      "studyPeriod": "2000–2025",
      "sampleSize": 24
    }
  ],
  "updatedAt": "2026-01-01T09:00:00Z"
}
```

### `correlation`

- **Used by:** Premium: Correlation Matrix
- **Key:** all
- **Languages:** language-neutral
- **Read by:** `src/data/providers/analysis.ts`

```json
{
  "assets": [
    "XAU/USD",
    "DXY"
  ],
  "matrix": [
    [
      1,
      -0.6
    ],
    [
      -0.6,
      1
    ]
  ],
  "window": "90 days",
  "updatedAt": "2026-01-01T09:00:00Z"
}
```

### `country_snapshot`

- **Used by:** Pro: Multi-Country / Premium: Macro Dashboard
- **Key:** all
- **Languages:** language-neutral
- **Read by:** `src/data/providers/analysis.ts`

```json
{
  "countries": [
    {
      "code": "US",
      "metrics": [
        {
          "indicatorId": "cpi",
          "value": "3.1%",
          "previous": "3.2%",
          "date": "2026-01"
        }
      ]
    }
  ],
  "updatedAt": "2026-01-01T09:00:00Z"
}
```

### `risk`

- **Used by:** Premium: Macro Dashboard (risk & volatility)
- **Key:** all
- **Languages:** one row per language (en / fr / ar)
- **Read by:** `src/data/providers/analysis.ts`

```json
{
  "items": [
    {
      "marketSlug": "xau-usd",
      "level": "elevated",
      "note": "…"
    }
  ],
  "updatedAt": "2026-01-01T09:00:00Z"
}
```

## C. AI knowledge slots

| Slot | Where | What to fill | Format |
|---|---|---|---|
| Knowledge base | Admin → Knowledge base (`/admin/knowledge`) | Your own research, glossaries, methodology notes | PDF, Markdown or TXT (≤ 8 MB), chunked + embedded automatically; answers cite the document title |
| System prompts | `src/ai/prompts/v1/*.md` | Edit tone, rules, formats; copy to `v2/` and set `AI_PROMPT_VERSION=v2` to roll out | Markdown with `{{language}}`, `{{plan}}`, `{{today}}` variables |
| Evaluation set | `src/ai/evals/cases.json` | Add your real user questions and expected behaviours | `{id, locale, question, expect}`; run `npx tsx src/ai/evals/run.ts` |
| LLM key | `.env` | `ANTHROPIC_API_KEY` or `OPENAI_API_KEY` (+ `AI_PROVIDER`) | Never exposed to the browser |

Without an LLM key the assistant runs in retrieval-only mode: it answers from the built-in MMT library and your knowledge base, and states plainly when it has nothing. AI-only features (scenario simulator, reaction analysis, briefing, news impact) show a designed "engine unreachable" state until a key is set.
