import { NextResponse } from "next/server";
import { MARKETS } from "@/config/markets";
import { getMarketAnalysis } from "@/data/providers/analysis";
import { apiKeyAuth } from "@/lib/api-auth";
import { isResponse } from "@/lib/guard";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const a = await apiKeyAuth(req);
  if (isResponse(a)) return a;
  const lang = new URL(req.url).searchParams.get("lang");
  const l = lang === "fr" || lang === "ar" ? lang : "en";
  const data = await Promise.all(MARKETS.map(async (m) => {
    const an = await getMarketAnalysis(m.slug, l);
    return { slug: m.slug, symbol: m.symbol, name: m.name[l], category: m.category, currencies: m.currencies, centralBanks: m.centralBanks, analysis: an.status === "ok" ? an.data : null };
  }));
  return NextResponse.json({ data, disclaimer: "Educational content, not investment advice." });
}
