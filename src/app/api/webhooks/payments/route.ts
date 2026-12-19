import { NextResponse } from "next/server";
import { db } from "@/db";
import { paymentEvents } from "@/db/schema";
import { getProvider } from "@/payments";
import { applySubscription } from "@/payments/subscriptions";
import { apiError } from "@/lib/guard";
import { clientIp, rateLimit } from "@/lib/security";

export const dynamic = "force-dynamic";

// Signature-verified, idempotent webhook. Never logs payloads (they contain customer data).
export async function POST(req: Request) {
  const rl = await rateLimit(`webhook:${clientIp(req.headers)}`, 120, 60);
  if (!rl.ok) return apiError("rate_limited", 429);
  const provider = getProvider();
  if (!provider.parseWebhook) return apiError("not_supported", 404);
  const raw = await req.text();
  if (raw.length > 500_000) return apiError("payload_too_large", 413);
  let ev;
  try { ev = provider.parseWebhook(raw, req.headers); } catch { return apiError("invalid_signature", 401); }
  if (!ev) return NextResponse.json({ ok: true, ignored: true });

  const inserted = await db.insert(paymentEvents).values({ id: ev.id, provider: provider.id, type: ev.type }).onConflictDoNothing().returning({ id: paymentEvents.id });
  if (!inserted.length) return NextResponse.json({ ok: true, duplicate: true });
  if (!ev.userId || !ev.plan) return NextResponse.json({ ok: true, ignored: true });

  const live = ev.status === "active" || ev.status === "trialing" || ev.status === "past_due" || (ev.status === "cancelled" && !!ev.periodEnd && ev.periodEnd > new Date());
  await applySubscription(ev.userId, {
    plan: live ? ev.plan : "free", status: ev.status, provider: provider.id,
    customerId: ev.customerId, subscriptionId: ev.subscriptionId, periodEnd: ev.periodEnd, cancelAtPeriodEnd: ev.cancelAtPeriodEnd,
  });
  return NextResponse.json({ ok: true });
}
