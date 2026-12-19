import type { MetadataRoute } from "next";
import { INDICATORS } from "@/config/indicators";
import { MARKETS } from "@/config/markets";
import { SITE } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = SITE.url.replace(/\/$/, "");
  const statics = ["", "/pricing", "/about", "/legal", "/markets", "/indicators", "/calendar", "/glossary", "/learn", "/news"];
  return [
    ...statics.map((p) => ({ url: `${base}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 })),
    ...MARKETS.map((m) => ({ url: `${base}/markets/${m.slug}`, changeFrequency: "daily" as const, priority: 0.8 })),
    ...INDICATORS.map((i) => ({ url: `${base}/indicators/${i.id}`, changeFrequency: "monthly" as const, priority: 0.6 })),
  ];
}
