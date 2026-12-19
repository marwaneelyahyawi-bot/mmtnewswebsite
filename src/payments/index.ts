// Provider-agnostic payments. Stripe does not onboard Moroccan merchants, so the default adapter is
// Lemon Squeezy (merchant of record: handles VAT/tax and payouts). Paddle or any other MoR can be added by
// implementing `PaymentProvider` and returning it from `getProvider()`. Nothing else in the app changes.
import { createHmac, timingSafeEqual } from "node:crypto";
import type { PlanId } from "@/config/entitlements";
import { createHash } from "node:crypto";
const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");

export type PaidPlan = Exclude<PlanId, "free">;
export interface NormalizedEvent {
  id: string; type: string; userId: string | null; plan: PaidPlan | null;
  status: "active" | "trialing" | "past_due" | "cancelled" | "expired";
  customerId: string | null; subscriptionId: string | null; periodEnd: Date | null; cancelAtPeriodEnd: boolean;
}
export interface PaymentProvider {
  id: "lemonsqueezy" | "sandbox";
  createCheckout?(i: { userId: string; email: string; plan: PaidPlan; returnUrl: string }): Promise<{ url: string }>;
  portalUrl?(subscriptionId: string): Promise<string | null>;
  parseWebhook?(raw: string, headers: Headers): NormalizedEvent | null; // throws "bad_signature"
}

const ls = () => ({
  key: process.env.LEMONSQUEEZY_API_KEY, store: process.env.LEMONSQUEEZY_STORE_ID,
  variants: { pro: process.env.LEMONSQUEEZY_VARIANT_PRO, premium: process.env.LEMONSQUEEZY_VARIANT_PREMIUM },
  secret: process.env.LEMONSQUEEZY_WEBHOOK_SECRET,
});
const LS_HEADERS = (key: string) => ({ Accept: "application/vnd.api+json", "Content-Type": "application/vnd.api+json", Authorization: `Bearer ${key}` });

const lemonsqueezy: PaymentProvider = {
  id: "lemonsqueezy",
  async createCheckout({ userId, email, plan, returnUrl }) {
    const c = ls();
    if (!c.key || !c.store || !c.variants[plan]) throw new Error("payments_not_configured");
    const res = await fetch("https://api.lemonsqueezy.com/v1/checkouts", {
      method: "POST", headers: LS_HEADERS(c.key),
      body: JSON.stringify({ data: { type: "checkouts",
        attributes: { checkout_data: { email, custom: { user_id: userId } }, product_options: { redirect_url: returnUrl } },
        relationships: { store: { data: { type: "stores", id: c.store } }, variant: { data: { type: "variants", id: c.variants[plan] } } } } }),
    });
    if (!res.ok) throw new Error("checkout_failed");
    const j = (await res.json()) as { data: { attributes: { url: string } } };
    return { url: j.data.attributes.url };
  },
  async portalUrl(subscriptionId) {
    const c = ls();
    if (!c.key) return null;
    const res = await fetch(`https://api.lemonsqueezy.com/v1/subscriptions/${encodeURIComponent(subscriptionId)}`, { headers: LS_HEADERS(c.key) });
    if (!res.ok) return null;
    const j = (await res.json()) as { data: { attributes: { urls?: { customer_portal?: string } } } };
    return j.data.attributes.urls?.customer_portal ?? null;
  },
  parseWebhook(raw, headers) {
    const c = ls();
    const sig = headers.get("x-signature") ?? "";
    if (!c.secret) throw new Error("bad_signature");
    const expected = createHmac("sha256", c.secret).update(raw).digest("hex");
    const a = Buffer.from(sig, "hex"), b = Buffer.from(expected, "hex");
    if (a.length !== b.length || !timingSafeEqual(a, b)) throw new Error("bad_signature");
    const j = JSON.parse(raw) as { meta: { event_name: string; custom_data?: { user_id?: string } }; data: { id: string; attributes: Record<string, unknown> } };
    const type = j.meta.event_name;
    if (!type.startsWith("subscription_") || type.startsWith("subscription_payment")) return null;
    const a2 = j.data.attributes as { status?: string; variant_id?: number | string; customer_id?: number | string; renews_at?: string | null; ends_at?: string | null; cancelled?: boolean };
    const variant = String(a2.variant_id ?? "");
    const plan: PaidPlan | null = variant && variant === c.variants.premium ? "premium" : variant && variant === c.variants.pro ? "pro" : null;
    const map: Record<string, NormalizedEvent["status"]> = { on_trial: "trialing", active: "active", past_due: "past_due", unpaid: "past_due", cancelled: "cancelled", expired: "expired", paused: "expired" };
    return {
      id: sha256(raw), type, userId: j.meta.custom_data?.user_id ?? null, plan, status: map[a2.status ?? ""] ?? "expired",
      customerId: a2.customer_id ? String(a2.customer_id) : null, subscriptionId: j.data.id,
      periodEnd: a2.ends_at ? new Date(a2.ends_at) : a2.renews_at ? new Date(a2.renews_at) : null, cancelAtPeriodEnd: !!a2.cancelled,
    };
  },
};

const sandbox: PaymentProvider = { id: "sandbox" };

export function getProvider(): PaymentProvider {
  const p = process.env.PAYMENT_PROVIDER;
  if (p === "sandbox") return sandbox; // instant activation for testing. NEVER set in production.
  return lemonsqueezy;
}
