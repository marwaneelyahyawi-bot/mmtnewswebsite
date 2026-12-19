import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { subscriptions } from "@/db/schema";
import type { PlanId } from "@/config/entitlements";

export async function applySubscription(userId: string, v: { plan: PlanId; status: string; provider: string; customerId?: string | null; subscriptionId?: string | null; periodEnd?: Date | null; cancelAtPeriodEnd?: boolean }) {
  const values = {
    userId, plan: v.plan, status: v.status, provider: v.provider, providerCustomerId: v.customerId ?? null,
    providerSubscriptionId: v.subscriptionId ?? null, currentPeriodEnd: v.periodEnd ?? null, cancelAtPeriodEnd: v.cancelAtPeriodEnd ?? false, updatedAt: new Date(),
  };
  await db.insert(subscriptions).values(values).onConflictDoUpdate({ target: subscriptions.userId, set: values });
}
export const getSubscription = async (userId: string) => (await db.select().from(subscriptions).where(eq(subscriptions.userId, userId)).limit(1))[0] ?? null;
