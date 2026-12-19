import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { timingSafeEqual } from "node:crypto";
import { db } from "@/db";
import { alerts, notifications, users } from "@/db/schema";
import { getCalendar } from "@/data/providers/calendar";
import { getIndicator } from "@/config/indicators";
import { tx } from "@/i18n";
import { apiError } from "@/lib/guard";

export const dynamic = "force-dynamic";

// Run every 5 minutes (Vercel Cron / any scheduler): GET /api/cron/alerts with `Authorization: Bearer $CRON_SECRET`.
// Creates in-app notifications for event reminders and optionally e-mails them through Resend.
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET ?? "";
  const given = (req.headers.get("authorization") ?? "").replace(/^Bearer /, "");
  if (!secret || given.length !== secret.length || !timingSafeEqual(Buffer.from(given), Buffer.from(secret))) return apiError("unauthorized", 401);

  const now = Date.now();
  const cal = await getCalendar({ from: new Date(now), to: new Date(now + 24 * 3600_000) });
  if (cal.status !== "ok") return NextResponse.json({ processed: 0, calendar: cal.status });
  const rows = await db.select({ a: alerts, email: users.email }).from(alerts).innerJoin(users, eq(users.id, alerts.userId)).where(eq(alerts.active, true));
  let sent = 0;
  for (const { a, email } of rows) {
    if (a.kind !== "event_reminder" || !a.indicatorId) continue;
    const ind = getIndicator(a.indicatorId);
    const ev = cal.data.find((e) => e.indicatorId === a.indicatorId && new Date(e.at).getTime() - now <= a.leadMinutes * 60_000 && new Date(e.at).getTime() > now);
    if (!ev || a.lastTriggeredKey === ev.id) continue;
    const title = `${ind ? tx(ind.name, "en") : ev.title} · ${ev.country}`;
    const body = `Release in under ${a.leadMinutes} min. Forecast ${ev.forecast ?? "n/a"}, previous ${ev.previous ?? "n/a"}.`;
    await db.insert(notifications).values({ userId: a.userId, title, body });
    await db.update(alerts).set({ lastTriggeredKey: ev.id }).where(eq(alerts.id, a.id));
    if (process.env.RESEND_API_KEY) {
      await fetch("https://api.resend.com/emails", {
        method: "POST", headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: process.env.EMAIL_FROM, to: email, subject: title, text: body }),
      }).catch(() => undefined);
    }
    sent++;
  }
  return NextResponse.json({ processed: rows.length, sent });
}
