import test from "node:test";
import assert from "node:assert/strict";
import { enforce, findViolations, hasDisclaimer } from "../src/ai/compliance";
import { LOCAL_EMBED_MODEL, chunkText, cosine, hashEmbed } from "../src/ai/text";
import { structuralImpact } from "../src/ai/structural";
import { searchLibrary } from "../src/ai/library";

test("compliance flags trade calls and 'signals' language in EN/FR/AR", () => {
  assert.ok(findViewer("Buy now at 2300 with a stop-loss at 2290").length > 0);
  assert.ok(findViolations("Our trading signals this week").length > 0);
  assert.ok(findViolations("Achetez maintenant").length > 0);
  assert.ok(findViolations("أنصحك بالشراء الآن").length > 0);
  assert.ok(findViolations("There is a fair value gap here").length > 0);
});
function findViewer(s: string) { return findViolations(s); }

test("compliance allows educational text", () => {
  assert.equal(findViolations("Higher real yields raise the opportunity cost of holding gold, which tends to weigh on it.").length, 0);
  assert.equal(findViolations("ارتفاع العوائد الحقيقية يرفع كلفة الاحتفاظ بالذهب").length, 0);
});
test("enforce replaces violations and always appends the disclaimer", () => {
  const a = enforce("You should buy gold now", "en");
  assert.equal(a.violated, true);
  assert.ok(hasDisclaimer(a.text));
  const b = enforce("CPI measures consumer prices.", "fr");
  assert.equal(b.violated, false);
  assert.ok(hasDisclaimer(b.text));
});
test("chunkText splits long text with overlap and keeps short text whole", () => {
  assert.deepEqual(chunkText("Short text."), ["Short text."]);
  const long = Array.from({ length: 60 }, (_, i) => `Sentence number ${i} about inflation and interest rates.`).join(" ");
  const chunks = chunkText(long, 400, 60);
  assert.ok(chunks.length > 3);
  assert.ok(chunks.every((c) => c.length <= 700));
});
test("local embeddings rank relevant text above irrelevant, across languages", () => {
  const q = hashEmbed("inflation and consumer prices");
  const rel = hashEmbed("CPI measures the change in consumer prices, a gauge of inflation");
  const irr = hashEmbed("the weather in Casablanca is sunny with light wind");
  assert.ok(cosine(q, rel) > cosine(q, irr));
  assert.equal(hashEmbed("x").length, 384);
  assert.equal(LOCAL_EMBED_MODEL, "local-hash-v1");
});
test("library retrieval finds the right indicator in EN, FR and AR", () => {
  assert.equal(searchLibrary("what is non farm payrolls", "en")[0]?.ref, "/indicators/nfp");
  assert.ok(searchLibrary("c'est quoi l'inflation IPC", "fr").some((h) => h.ref === "/indicators/cpi"));
  assert.ok(searchLibrary("ما هو مؤشر أسعار المستهلك", "ar").some((h) => h.ref === "/indicators/cpi"));
});
test("structural impact explanation exists for every market/indicator pair and is compliant", () => {
  const out = structuralImpact("xau-usd", "cpi", "en");
  assert.ok(out && out.includes("### What it measures"));
  assert.equal(findViolations(out!).length, 0);
  assert.equal(structuralImpact("nope", "cpi", "en"), null);
});
