import { NextResponse } from "next/server";
import { z } from "zod";
import { apiError, guard, isResponse, parseJson } from "@/lib/guard";
import { getProvider } from "@/payments";
import { applySubscription } from "@/payments/subscriptions";
import { SITE } from "@/config/site";

export const dynamic = "force-dynamic";
const schema = z.object({ plan: z.enum(["pro", "premium"]) });

export async function POST(req: Request) {
  const g = await guard(req, { rl: ["checkout", 10, 300] });
  if (isResponse(g)) return g;
  const parsed = await parseJson(req, schema);
  if (isResponse(parsed)) return parsed;
  const { user } = g.viewer;
  const provider = getProvider();
  const returnUrl = `${SITE.url}/account/billing?status=success`;
  try {
    if (provider.id === "sandbox") {
      console.warn("[payments] sandbox provider active: plans are granted without payment");
      await applySubscription(user.id, { plan: parsed.data.plan, status: "active", provider: "sandbox" });
      return NextResponse.json({ url: "/account/billing?status=success" });
    }
    const { url } = await provider.createCheckout!({ userId: user.id, email: user.email, plan: parsed.data.plan, returnUrl });
    return NextResponse.json({ url });
  } catch (e) {
    console.error("[billing/checkout]", e instanceof Error ? e.message : "error");
    return apiError("payments_unavailable", 503);
  }
}
