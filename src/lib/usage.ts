import "server-only";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { usageCounters } from "@/db/schema";

const today = () => new Date().toISOString().slice(0, 10);

/** Atomically consumes one unit if the daily limit allows. `limit === null` means unlimited. */
export async function consume(userId: string, key: string, limit: number | null): Promise<{ ok: boolean; used: number }> {
  if (limit === null) {
    await bump(userId, key);
    return { ok: true, used: 0 };
  }
  if (limit <= 0) return { ok: false, used: 0 };
  const rows = await db
    .insert(usageCounters)
    .values({ userId, key, day: today(), count: 1 })
    .onConflictDoUpdate({
      target: [usageCounters.userId, usageCounters.key, usageCounters.day],
      set: { count: sql`${usageCounters.count} + 1` },
      setWhere: sql`${usageCounters.count} < ${limit}`,
    })
    .returning({ count: usageCounters.count });
  if (rows.length === 0) return { ok: false, used: limit };
  return { ok: true, used: rows[0].count };
}
async function bump(userId: string, key: string) {
  await db
    .insert(usageCounters)
    .values({ userId, key, day: today(), count: 1 })
    .onConflictDoUpdate({ target: [usageCounters.userId, usageCounters.key, usageCounters.day], set: { count: sql`${usageCounters.count} + 1` } });
}
export async function usedToday(userId: string, key: string) {
  const [r] = await db.select({ c: usageCounters.count }).from(usageCounters).where(and(eq(usageCounters.userId, userId), eq(usageCounters.key, key), eq(usageCounters.day, today()))).limit(1);
  return r?.c ?? 0;
}
/** Give a unit back (e.g. the AI call failed after consuming). */
export async function refund(userId: string, key: string) {
  await db.update(usageCounters).set({ count: sql`greatest(${usageCounters.count} - 1, 0)` }).where(and(eq(usageCounters.userId, userId), eq(usageCounters.key, key), eq(usageCounters.day, today())));
}
