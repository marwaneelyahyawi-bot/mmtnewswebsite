import "server-only";
import { NextResponse } from "next/server";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { apiKeys, users } from "@/db/schema";
import { LIMITS, can } from "@/config/entitlements";
import { apiError } from "./guard";
import { rateLimit, sha256 } from "./security";
import { consume } from "./usage";
import { planForUser } from "./viewer";

/** Bearer-key auth for /api/v1/*: hashed key lookup, Premium check, per-minute rate limit and daily quota. */
export async function apiKeyAuth(req: Request): Promise<{ userId: string } | NextResponse> {
  const key = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  if (!key.startsWith("mmt_") || key.length > 100) return apiError("invalid_key", 401);
  const [row] = await db.select({ id: apiKeys.id, userId: apiKeys.userId, role: users.role }).from(apiKeys).innerJoin(users, eq(users.id, apiKeys.userId)).where(and(eq(apiKeys.keyHash, sha256(key)), isNull(apiKeys.revokedAt))).limit(1);
  if (!row) return apiError("invalid_key", 401);
  const plan = await planForUser(row.userId, row.role);
  if (!can(plan, "api")) return apiError("upgrade_required", 402);
  const rl = await rateLimit(`api:${row.userId}`, 60, 60);
  if (!rl.ok) return apiError("rate_limited", 429, { retryAfter: rl.retryAfter });
  const q = await consume(row.userId, "api", LIMITS[plan].apiPerDay);
  if (!q.ok) return apiError("daily_quota_exceeded", 429);
  void db.update(apiKeys).set({ lastUsedAt: new Date() }).where(eq(apiKeys.id, row.id)).catch(() => undefined);
  return { userId: row.userId };
}
