import test from "node:test";
import assert from "node:assert/strict";
import { FEATURES, LIMITS, PLANS, can, featuresOf, planRank, requiredPlan, type FeatureId } from "../src/config/entitlements";

test("plan ordering is free < pro < premium", () => {
  assert.ok(planRank("free") < planRank("pro") && planRank("pro") < planRank("premium"));
});
test("Free has the six required features and not the Pro ones", () => {
  assert.equal(featuresOf("free").length, 6);
  for (const f of ["historical", "sentiment", "alerts", "reports", "central_banks"] as FeatureId[]) assert.equal(can("free", f), false, f);
  for (const f of ["calendar_today", "indicators_basic", "actual_vs_forecast", "news_basic", "ai_basic", "impact_basic"] as FeatureId[]) assert.equal(can("free", f), true, f);
});
test("Pro includes Free; Premium includes Pro", () => {
  for (const f of Object.keys(FEATURES) as FeatureId[]) {
    if (requiredPlan(f) === "free") assert.ok(can("pro", f) && can("premium", f));
    if (requiredPlan(f) === "pro") assert.ok(can("pro", f) && can("premium", f) && !can("free", f));
    if (requiredPlan(f) === "premium") assert.ok(can("premium", f) && !can("pro", f));
  }
});
test("limits and prices match the brief", () => {
  assert.equal(LIMITS.free.aiChatPerDay, 3);
  assert.equal(LIMITS.free.impactPerDay, 1);
  assert.equal(LIMITS.pro.aiChatPerDay, null);
  assert.equal(PLANS.free.priceUsd, 0);
  assert.equal(PLANS.pro.priceUsd, 19.99);
  assert.equal(PLANS.premium.priceUsd, 49.99);
  assert.equal(LIMITS.premium.dashboards, null);
});
test("every feature has a name and blurb in all three languages", () => {
  for (const f of Object.values(FEATURES)) for (const l of ["en", "fr", "ar"] as const) assert.ok(f.name[l] && f.blurb[l]);
});
