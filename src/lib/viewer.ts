import "server-only";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { and, eq, gt } from "drizzle-orm";
import { db } from "@/db";
import { sessions, subscriptions, users } from "@/db/schema";
import { LIMITS, can, isPlan, type FeatureId, type PlanId } from "@/config/entitlements";
import { randomToken, sha256 } from "./security";

export const SESSION_COOKIE = "mmt_session";
const SESSION_DAYS = 30;

export interface SessionUser { id: string; email: string; name: string; role: "user" | "admin" }
export interface Viewer { user: SessionUser | null; plan: PlanId; can: (f: FeatureId) => boolean; limits: (typeof LIMITS)[PlanId] }

export const adminEmails = () => (process.env.ADMIN_EMAILS ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);

export async function createSession(userId: string) {
  const token = randomToken();
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86400_000);
  await db.insert(sessions).values({ userId, tokenHash: sha256(token), expiresAt });
  const h = await headers();
  const secure = h.get("x-forwarded-proto") === "https";
  (await cookies()).set(SESSION_COOKIE, token, { httpOnly: true, sameSite: "lax", secure, path: "/", expires: expiresAt });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await db.delete(sessions).where(eq(sessions.tokenHash, sha256(token)));
  jar.delete(SESSION_COOKIE);
}

export async function planForUser(userId: string, role: string): Promise<PlanId> {
  if (role === "admin") return "premium";
  const [sub] = await db.select().from(subscriptions).where(eq(subscriptions.userId, userId)).limit(1);
  if (!sub || !isPlan(sub.plan)) return "free";
  const live = ["active", "trialing", "past_due"].includes(sub.status) || (sub.status === "cancelled" && sub.currentPeriodEnd && sub.currentPeriodEnd > new Date());
  const inPeriod = !sub.currentPeriodEnd || sub.currentPeriodEnd > new Date() || sub.provider === "sandbox";
  return live && inPeriod ? sub.plan : "free";
}

export const getViewer = cache(async (): Promise<Viewer> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  let user: SessionUser | null = null;
  if (token) {
    const [row] = await db
      .select({ id: users.id, email: users.email, name: users.name, role: users.role })
      .from(sessions)
      .innerJoin(users, eq(users.id, sessions.userId))
      .where(and(eq(sessions.tokenHash, sha256(token)), gt(sessions.expiresAt, new Date())))
      .limit(1);
    if (row) user = { ...row, role: row.role === "admin" ? "admin" : "user" };
  }
  const plan: PlanId = user ? await planForUser(user.id, user.role) : "free";
  return { user, plan, can: (f) => can(plan, f), limits: LIMITS[plan] };
});
