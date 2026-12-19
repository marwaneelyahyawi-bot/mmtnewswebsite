import { NextResponse } from "next/server";
import { apiError, guard, isResponse } from "@/lib/guard";
import { getHistory } from "@/data/providers/history";
import { toCsv } from "@/data/derive";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const g = await guard(req, { feature: "historical", rl: ["hist", 30, 60] });
  if (isResponse(g)) return g;
  const u = new URL(req.url);
  const indicator = (u.searchParams.get("indicator") ?? "").slice(0, 40);
  const country = (u.searchParams.get("country") ?? "").slice(0, 4);
  const years = Math.min(30, Math.max(1, Number(u.searchParams.get("years")) || 10));
  const r = await getHistory(indicator, country, years);
  if (r.status !== "ok") return apiError(r.status === "empty" ? "not_found" : "provider_unavailable", r.status === "empty" ? 404 : 502);
  const csv = toCsv([["date", "value", "unit"], ...r.data.points.map((p) => [p.date, p.value, r.data.unit])]);
  return new NextResponse(csv, { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="${indicator}-${country}.csv"` } });
}
