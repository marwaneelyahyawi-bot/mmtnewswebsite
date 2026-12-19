"use server";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, count, eq, isNull } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { alerts, apiKeys, dashboards, notifications, userPrefs, users } from "@/db/schema";
import { MARKETS } from "@/config/markets";
import { INDICATORS } from "@/config/indicators";
import { WIDGET_TYPES } from "@/config/widgets";
import { LOCALE_COOKIE, THEME_COOKIE, isLocale } from "@/i18n";
import type { FormState } from "./auth-actions";
import { hashPassword, randomToken, sha256, verifyPassword } from "./security";
import { destroySession, getViewer } from "./viewer";

const cookieOpts = { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" as const };
async function requireUser() {
  const v = await getViewer();
  if (!v.user) redirect("/login");
  return v as typeof v & { user: NonNullable<typeof v.user> };
}
async function upsertPrefs(userId: string, set: Partial<typeof userPrefs.$inferInsert>) {
  await db.insert(userPrefs).values({ userId, ...set }).onConflictDoUpdate({ target: userPrefs.userId, set });
}

export async function setLocaleAction(locale: string) {
  if (!isLocale(locale)) return;
  (await cookies()).set(LOCALE_COOKIE, locale, cookieOpts);
  const v = await getViewer();
  if (v.user) await upsertPrefs(v.user.id, { locale });
}
export async function setThemeAction(theme: string) {
  if (theme !== "dark" && theme !== "light") return;
  (await cookies()).set(THEME_COOKIE, theme, cookieOpts);
  const v = await getViewer();
  if (v.user) await upsertPrefs(v.user.id, { theme });
}

export async function savePrefsAction(_: FormState, fd: FormData): Promise<FormState> {
  const v = await requireUser();
  const locale = String(fd.get("locale")), theme = String(fd.get("theme"));
  const watched = fd.getAll("watched").map(String).filter((s) => MARKETS.some((m) => m.slug === s)).slice(0, 30);
  if (!isLocale(locale) || (theme !== "dark" && theme !== "light")) return { error: "invalid_input" };
  const jar = await cookies();
  jar.set(LOCALE_COOKIE, locale, cookieOpts);
  jar.set(THEME_COOKIE, theme, cookieOpts);
  await upsertPrefs(v.user.id, { locale, theme, watched });
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function toggleWatchAction(slug: string) {
  const v = await requireUser();
  if (!MARKETS.some((m) => m.slug === slug)) return;
  const [p] = await db.select().from(userPrefs).where(eq(userPrefs.userId, v.user.id)).limit(1);
  const cur = p?.watched ?? [];
  await upsertPrefs(v.user.id, { watched: cur.includes(slug) ? cur.filter((s) => s !== slug) : [...cur, slug].slice(0, 30) });
  revalidatePath("/markets");
}

export async function updateProfileAction(_: FormState, fd: FormData): Promise<FormState> {
  const v = await requireUser();
  const name = z.string().trim().min(2).max(80).safeParse(fd.get("name"));
  if (!name.success) return { error: "invalid_input" };
  await db.update(users).set({ name: name.data }).where(eq(users.id, v.user.id));
  revalidatePath("/account/profile");
  return { ok: true };
}

export async function changePasswordAction(_: FormState, fd: FormData): Promise<FormState> {
  const v = await requireUser();
  const next = z.string().min(8).max(128).safeParse(fd.get("next"));
  if (!next.success) return { error: "weak_password" };
  const [u] = await db.select().from(users).where(eq(users.id, v.user.id)).limit(1);
  if (!(await verifyPassword(String(fd.get("current") ?? ""), u.passwordHash))) return { error: "invalid_credentials" };
  await db.update(users).set({ passwordHash: await hashPassword(next.data) }).where(eq(users.id, u.id));
  return { ok: true };
}

export async function deleteAccountAction(_: FormState, fd: FormData): Promise<FormState> {
  const v = await requireUser();
  const [u] = await db.select().from(users).where(eq(users.id, v.user.id)).limit(1);
  if (!(await verifyPassword(String(fd.get("password") ?? ""), u.passwordHash))) return { error: "invalid_credentials" };
  await db.delete(users).where(eq(users.id, u.id)); // cascades: sessions, prefs, alerts, dashboards, keys, messages
  await destroySession();
  redirect("/");
}

// ── Alerts (Pro) ────────────────────────────────────────────
const alertSchema = z.object({ indicatorId: z.string().refine((s) => INDICATORS.some((i) => i.id === s)), marketSlug: z.string().optional(), leadMinutes: z.coerce.number().int().refine((n) => [5, 15, 30, 60, 120, 1440].includes(n)) });
export async function createAlertAction(_: FormState, fd: FormData): Promise<FormState> {
  const v = await requireUser();
  if (!v.can("alerts")) return { error: "upgrade_required" };
  const p = alertSchema.safeParse({ indicatorId: fd.get("indicatorId"), marketSlug: fd.get("marketSlug") || undefined, leadMinutes: fd.get("leadMinutes") });
  if (!p.success) return { error: "invalid_input" };
  const [{ n }] = await db.select({ n: count() }).from(alerts).where(eq(alerts.userId, v.user.id));
  if (n >= v.limits.alerts) return { error: "limit_reached" };
  await db.insert(alerts).values({ userId: v.user.id, kind: "event_reminder", indicatorId: p.data.indicatorId, marketSlug: p.data.marketSlug, leadMinutes: p.data.leadMinutes });
  revalidatePath("/alerts");
  return { ok: true };
}
export async function deleteAlertAction(id: string) {
  const v = await requireUser();
  await db.delete(alerts).where(and(eq(alerts.id, id), eq(alerts.userId, v.user.id)));
  revalidatePath("/alerts");
}
export async function toggleAlertAction(id: string, active: boolean) {
  const v = await requireUser();
  await db.update(alerts).set({ active }).where(and(eq(alerts.id, id), eq(alerts.userId, v.user.id)));
  revalidatePath("/alerts");
}
export async function readNotificationsAction() {
  const v = await requireUser();
  await db.update(notifications).set({ readAt: new Date() }).where(and(eq(notifications.userId, v.user.id), isNull(notifications.readAt)));
  revalidatePath("/alerts");
}

// ── Dashboards (Premium) ───────────────────────────────────
export async function createDashboardAction(_: FormState, fd: FormData): Promise<FormState> {
  const v = await requireUser();
  if (!v.can("dashboards")) return { error: "upgrade_required" };
  const name = z.string().trim().min(2).max(60).safeParse(fd.get("name"));
  if (!name.success) return { error: "invalid_input" };
  await db.insert(dashboards).values({ userId: v.user.id, name: name.data, widgets: [] });
  revalidatePath("/dashboards");
  return { ok: true };
}
export async function deleteDashboardAction(id: string) {
  const v = await requireUser();
  await db.delete(dashboards).where(and(eq(dashboards.id, id), eq(dashboards.userId, v.user.id)));
  revalidatePath("/dashboards");
}
export async function addWidgetAction(id: string, type: string, ref?: string) {
  const v = await requireUser();
  if (!v.can("dashboards") || !(WIDGET_TYPES as readonly string[]).includes(type)) return;
  if (type === "market" && !MARKETS.some((m) => m.slug === ref)) return;
  const [d] = await db.select().from(dashboards).where(and(eq(dashboards.id, id), eq(dashboards.userId, v.user.id))).limit(1);
  if (!d || d.widgets.length >= 24) return;
  await db.update(dashboards).set({ widgets: [...d.widgets, { type, ref }] }).where(eq(dashboards.id, id));
  revalidatePath("/dashboards");
}
export async function removeWidgetAction(id: string, index: number) {
  const v = await requireUser();
  const [d] = await db.select().from(dashboards).where(and(eq(dashboards.id, id), eq(dashboards.userId, v.user.id))).limit(1);
  if (!d) return;
  await db.update(dashboards).set({ widgets: d.widgets.filter((_, i) => i !== index) }).where(eq(dashboards.id, id));
  revalidatePath("/dashboards");
}

// ── API keys (Premium) ─────────────────────────────────────
export async function createApiKeyAction(_: FormState, fd: FormData): Promise<FormState> {
  const v = await requireUser();
  if (!v.can("api")) return { error: "upgrade_required" };
  const name = z.string().trim().min(2).max(60).safeParse(fd.get("name"));
  if (!name.success) return { error: "invalid_input" };
  const [{ n }] = await db.select({ n: count() }).from(apiKeys).where(and(eq(apiKeys.userId, v.user.id), isNull(apiKeys.revokedAt)));
  if (n >= 5) return { error: "limit_reached" };
  const key = `mmt_${randomToken(30)}`;
  await db.insert(apiKeys).values({ userId: v.user.id, name: name.data, prefix: key.slice(0, 10), keyHash: sha256(key) });
  revalidatePath("/api-access");
  return { ok: true, secret: key }; // shown once, never stored in clear
}
export async function revokeApiKeyAction(id: string) {
  const v = await requireUser();
  await db.update(apiKeys).set({ revokedAt: new Date() }).where(and(eq(apiKeys.id, id), eq(apiKeys.userId, v.user.id)));
  revalidatePath("/api-access");
}
