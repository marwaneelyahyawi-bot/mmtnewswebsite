import { NextResponse } from "next/server";
import { getCalendar } from "@/data/providers/calendar";
import { apiKeyAuth } from "@/lib/api-auth";
import { apiError, isResponse } from "@/lib/guard";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const a = await apiKeyAuth(req);
  if (isResponse(a)) return a;
  const u = new URL(req.url);
  const from = new Date(u.searchParams.get("from") ?? Date.now());
  const to = new Date(u.searchParams.get("to") ?? from.getTime() + 7 * 86400_000);
  if (isNaN(+from) || isNaN(+to) || to < from || +to - +from > 31 * 86400_000) return apiError("invalid_range", 400);
  const r = await getCalendar({ from, to });
  if (r.status === "error") return apiError("provider_unavailable", 502);
  return NextResponse.json({ data: r.status === "ok" ? r.data : [], disclaimer: "Educational content, not investment advice." });
}
