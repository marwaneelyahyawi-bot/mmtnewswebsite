import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { alerts, aiMessages, apiKeys, dashboards, subscriptions, userPrefs, users } from "@/db/schema";
import { guard, isResponse } from "@/lib/guard";

export const dynamic = "force-dynamic";

/** Privacy: machine-readable export of the signed-in user's data (never includes password hash or key hashes). */
export async function GET(req: Request) {
  const g = await guard(req, { rl: ["export", 5, 3600] });
  if (isResponse(g)) return g;
  const id = g.viewer.user.id;
  const [[u], prefs, sub, al, dash, keys, msgs] = await Promise.all([
    db.select({ id: users.id, email: users.email, name: users.name, role: users.role, createdAt: users.createdAt }).from(users).where(eq(users.id, id)),
    db.select().from(userPrefs).where(eq(userPrefs.userId, id)),
    db.select({ plan: subscriptions.plan, status: subscriptions.status, provider: subscriptions.provider, currentPeriodEnd: subscriptions.currentPeriodEnd }).from(subscriptions).where(eq(subscriptions.userId, id)),
    db.select().from(alerts).where(eq(alerts.userId, id)),
    db.select().from(dashboards).where(eq(dashboards.userId, id)),
    db.select({ name: apiKeys.name, prefix: apiKeys.prefix, createdAt: apiKeys.createdAt, revokedAt: apiKeys.revokedAt }).from(apiKeys).where(eq(apiKeys.userId, id)),
    db.select({ role: aiMessages.role, content: aiMessages.content, createdAt: aiMessages.createdAt }).from(aiMessages).where(eq(aiMessages.userId, id)),
  ]);
  return new NextResponse(JSON.stringify({ user: u, preferences: prefs[0] ?? null, subscription: sub[0] ?? null, alerts: al, dashboards: dash, apiKeys: keys, aiHistory: msgs }, null, 2), {
    headers: { "content-type": "application/json", "content-disposition": 'attachment; filename="mmt-data-export.json"' },
  });
}
