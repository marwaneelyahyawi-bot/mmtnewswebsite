import { NextResponse } from "next/server";
import { apiError, guard, isResponse } from "@/lib/guard";
import { getProvider } from "@/payments";
import { applySubscription, getSubscription } from "@/payments/subscriptions";

export const dynamic = "force-dynamic";

/** Manage / cancel: provider customer portal (merchant of record) or, in sandbox mode, a direct downgrade. */
export async function POST(req: Request) {
  const g = await guard(req, { rl: ["portal", 10, 300] });
  if (isResponse(g)) return g;
  const sub = await getSubscription(g.viewer.user.id);
  if (!sub) return apiError("no_subscription", 404);
  if (sub.provider === "sandbox") {
    await applySubscription(g.viewer.user.id, { plan: "free", status: "active", provider: "sandbox" });
    return NextResponse.json({ url: "/account/billing?status=cancelled" });
  }
  const url = sub.providerSubscriptionId ? await getProvider().portalUrl?.(sub.providerSubscriptionId) : null;
  return url ? NextResponse.json({ url }) : apiError("portal_unavailable", 503);
}
