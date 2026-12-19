import test from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { outcomeOf, parseValue, surpriseIndex, toCsv } from "../src/data/derive";
import { cached } from "../src/data/cache";
import { dayBounds, dayKey } from "../src/lib/utils";
import { MARKETS, DRIVERS } from "../src/config/markets";
import { INDICATORS } from "../src/config/indicators";
import { GLOSSARY } from "../src/config/glossary";
import { CONTENT_KINDS } from "../src/data/content-schemas";
import type { CalendarEvent } from "../src/data/types";

test("parseValue handles %, K/M/B suffixes, signs and junk", () => {
  assert.equal(parseValue("3.2%"), 3.2);
  assert.equal(parseValue("227K"), 227000);
  assert.equal(parseValue("-1.5M"), -1500000);
  assert.equal(parseValue("1,234.5"), 1234.5);
  assert.equal(parseValue("n/a"), null);
  assert.equal(parseValue(null), null);
});
test("outcomeOf compares actual with forecast", () => {
  assert.equal(outcomeOf({ actual: "3.4%", forecast: "3.2%" }), "beat");
  assert.equal(outcomeOf({ actual: "3.0%", forecast: "3.2%" }), "miss");
  assert.equal(outcomeOf({ actual: "3.2%", forecast: "3.2%" }), "inline");
  assert.equal(outcomeOf({ actual: null, forecast: "3.2%" }), "pending");
});
const ev = (i: number, a: string, f: string): CalendarEvent => ({ id: String(i), at: new Date().toISOString(), country: "US", title: "CPI", importance: 3, actual: a, forecast: f, previous: null });
test("surpriseIndex is positive when data beats, negative when it misses, and needs enough observations", () => {
  const beat = surpriseIndex([ev(1, "3.4", "3.2"), ev(2, "3.5", "3.2"), ev(3, "3.3", "3.2")]);
  assert.ok(beat.US.score > 0 && beat.US.n === 3);
  const miss = surpriseIndex([ev(1, "3.0", "3.2"), ev(2, "2.9", "3.2"), ev(3, "3.1", "3.2")]);
  assert.ok(miss.US.score < 0);
  assert.deepEqual(surpriseIndex([ev(1, "3.4", "3.2")]), {});
});
test("toCsv quotes values", () => assert.equal(toCsv([["a", 'b"c']]), '"a","b""c"'));
test("dayBounds spans 24h and dayKey is stable", () => {
  const { from, to } = dayBounds(new Date("2026-01-15T12:00:00Z"));
  assert.equal(to.getTime() - from.getTime(), 86400_000 - 1);
  assert.equal(dayKey(new Date("2026-01-15T12:00:00Z")), "2026-01-15");
});
test("cache de-duplicates and serves stale on error", async () => {
  let n = 0;
  const f = () => { n++; return Promise.resolve(n); };
  assert.equal(await cached("k1", 1000, f), 1);
  assert.equal(await cached("k1", 1000, f), 1);
  let first = true;
  const g = async () => { if (first) { first = false; return "ok"; } throw new Error("boom"); };
  assert.equal(await cached("k2", 0, g), "ok");
  assert.equal(await cached("k2", 0, g), "ok"); // stale value instead of failure
});
test("registries are consistent and fully translated", () => {
  const slugs = new Set(MARKETS.map((m) => m.slug));
  assert.equal(slugs.size, MARKETS.length);
  for (const m of MARKETS) {
    for (const l of ["en", "fr", "ar"] as const) assert.ok(m.name[l] && m.overview[l], `${m.slug} ${l}`);
    for (const s of m.related) assert.ok(slugs.has(s), `${m.slug} related ${s}`);
    for (const [id, why] of m.drivers) { assert.ok(DRIVERS[id], id); for (const l of ["en", "fr", "ar"] as const) assert.ok(why[l]); }
    for (const i of m.indicators) assert.ok(INDICATORS.some((x) => x.id === i), `${m.slug} indicator ${i}`);
  }
  for (const i of INDICATORS) for (const l of ["en", "fr", "ar"] as const) assert.ok(i.name[l] && i.simple[l] && i.detail[l] && i.why[l] && i.reading[l]);
  for (const g of GLOSSARY) for (const l of ["en", "fr", "ar"] as const) assert.ok(g.term[l] && g.def[l]);
  assert.ok(MARKETS.length >= 14);
});
test("content examples validate against their own schema", () => {
  for (const [k, d] of Object.entries(CONTENT_KINDS)) assert.ok(d.schema.safeParse(d.example).success, k);
});
test("the word 'signals' never appears in UI copy", () => {
  const walk = (d: string): string[] => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : /\.(tsx?|json|md)$/.test(f) ? [p] : []; });
  const files = ["src/config", "src/i18n", "src/app", "src/components"].flatMap(walk);
  for (const f of files) assert.equal(/\bsignals?\b|\bsignaux\b/i.test(readFileSync(f, "utf8")), false, f);
});
test("Lemon Squeezy webhook signature verification (HMAC-SHA256)", async () => {
  process.env.LEMONSQUEEZY_WEBHOOK_SECRET = "s3cret";
  process.env.LEMONSQUEEZY_VARIANT_PRO = "111";
  const { getProvider } = await import("../src/payments");
  delete process.env.PAYMENT_PROVIDER;
  const p = getProvider();
  const raw = JSON.stringify({ meta: { event_name: "subscription_created", custom_data: { user_id: "u1" } }, data: { id: "42", attributes: { status: "active", variant_id: 111, customer_id: 7, renews_at: "2030-01-01T00:00:00Z" } } });
  const good = new Headers({ "x-signature": createHmac("sha256", "s3cret").update(raw).digest("hex") });
  const e = p.parseWebhook!(raw, good);
  assert.equal(e?.plan, "pro");
  assert.equal(e?.userId, "u1");
  assert.throws(() => p.parseWebhook!(raw, new Headers({ "x-signature": "00".repeat(32) })), /bad_signature/);
  assert.throws(() => p.parseWebhook!(raw + " ", good), /bad_signature/);
});
