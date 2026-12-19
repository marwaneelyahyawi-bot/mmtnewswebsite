import "server-only";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requiredPlan, type FeatureId } from "@/config/entitlements";
import { rateLimit, sameOrigin } from "./security";
import { getViewer, type Viewer } from "./viewer";

type Ok = { viewer: Viewer & { user: NonNullable<Viewer["user"]> } };
export const apiError = (code: string, status: number, extra: Record<string, unknown> = {}) => NextResponse.json({ error: code, ...extra }, { status });

/** Standard guard for cookie-authenticated API routes: origin check, login, plan feature, per-user rate limit. */
export async function guard(req: Request, opts: { feature?: FeatureId; admin?: boolean; rl?: [string, number, number] } = {}): Promise<Ok | NextResponse> {
  if (req.method !== "GET" && !sameOrigin(req)) return apiError("bad_origin", 403);
  const viewer = await getViewer();
  if (!viewer.user) return apiError("auth_required", 401);
  if (opts.admin && viewer.user.role !== "admin") return apiError("forbidden", 403);
  if (opts.feature && !viewer.can(opts.feature)) return apiError("upgrade_required", 402, { feature: opts.feature, plan: requiredPlan(opts.feature) });
  if (opts.rl) {
    const r = await rateLimit(`${opts.rl[0]}:${viewer.user.id}`, opts.rl[1], opts.rl[2]);
    if (!r.ok) return apiError("rate_limited", 429, { retryAfter: r.retryAfter });
  }
  return { viewer: viewer as Ok["viewer"] };
}

export async function parseJson<T extends z.ZodTypeAny>(req: Request, schema: T): Promise<{ data: z.infer<T> } | NextResponse> {
  const text = await req.text();
  if (text.length > 200_000) return apiError("payload_too_large", 413);
  let raw: unknown;
  try { raw = JSON.parse(text || "{}"); } catch { return apiError("invalid_json", 400); }
  const r = schema.safeParse(raw);
  if (!r.success) return apiError("invalid_input", 400, { issues: r.error.issues.map((i) => i.path.join(".") + ": " + i.message).slice(0, 5) });
  return { data: r.data };
}
export const isResponse = (x: unknown): x is NextResponse => x instanceof NextResponse;
