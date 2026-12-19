import { NextResponse } from "next/server";
import { z } from "zod";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { aiMessages } from "@/db/schema";
import { ask } from "@/ai/engine";
import { AiUnavailableError } from "@/ai/llm";
import { apiError, guard, isResponse, parseJson } from "@/lib/guard";
import { consume, refund, usedToday } from "@/lib/usage";
import { getLocale } from "@/i18n/server";

export const dynamic = "force-dynamic";
const body = z.object({ message: z.string().trim().min(2).max(1500) });

export async function GET(req: Request) {
  const g = await guard(req, { feature: "ai_basic" });
  if (isResponse(g)) return g;
  const { user, limits } = g.viewer;
  const rows = await db.select().from(aiMessages).where(eq(aiMessages.userId, user.id)).orderBy(desc(aiMessages.createdAt)).limit(40);
  const used = await usedToday(user.id, "ai_chat");
  return NextResponse.json({ messages: rows.reverse().map((r) => ({ id: r.id, role: r.role, content: r.content, sources: r.sources })), used, limit: limits.aiChatPerDay });
}

export async function DELETE(req: Request) {
  const g = await guard(req, { feature: "ai_basic" });
  if (isResponse(g)) return g;
  await db.delete(aiMessages).where(eq(aiMessages.userId, g.viewer.user.id));
  return NextResponse.json({ ok: true });
}

export async function POST(req: Request) {
  const g = await guard(req, { feature: "ai_basic", rl: ["ai-chat", 20, 60] });
  if (isResponse(g)) return g;
  const parsed = await parseJson(req, body);
  if (isResponse(parsed)) return parsed;
  const { user, plan, limits } = g.viewer;
  const locale = await getLocale();

  const quota = await consume(user.id, "ai_chat", limits.aiChatPerDay);
  if (!quota.ok) return apiError("limit_reached", 429, { limit: limits.aiChatPerDay, plan });

  try {
    const prev = await db.select().from(aiMessages).where(and(eq(aiMessages.userId, user.id))).orderBy(desc(aiMessages.createdAt)).limit(6);
    const history = prev.reverse().map((m) => ({ role: m.role as "user" | "assistant", content: m.content.slice(0, 1500) }));
    const out = await ask({ mode: "chat", plan, locale, question: parsed.data.message, history });
    const sources = out.sources.map((s) => ({ title: s.title, ref: s.ref }));
    await db.insert(aiMessages).values([
      { userId: user.id, role: "user", content: parsed.data.message },
      { userId: user.id, role: "assistant", content: out.text, sources },
    ]);
    return NextResponse.json({ text: out.text, sources, grounded: out.grounded, used: quota.used, limit: limits.aiChatPerDay });
  } catch (e) {
    await refund(user.id, "ai_chat");
    if (e instanceof AiUnavailableError) return apiError("ai_unavailable", 503);
    console.error("[ai/chat]", e instanceof Error ? e.message : "error");
    return apiError("server_error", 500);
  }
}
