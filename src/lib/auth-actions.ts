"use server";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { subscriptions, userPrefs, users } from "@/db/schema";
import { getLocale, getTheme } from "@/i18n/server";
import { clientIp, hashPassword, rateLimit, verifyPassword } from "./security";
import { adminEmails, createSession, destroySession } from "./viewer";

export interface FormState { error?: string; ok?: boolean; message?: string; secret?: string }

const email = z.string().trim().toLowerCase().email().max(200);
const registerSchema = z.object({ name: z.string().trim().min(2).max(80), email, password: z.string().min(8).max(128) });
const loginSchema = z.object({ email, password: z.string().min(1).max(128) });
const safeNext = (n: FormDataEntryValue | null) => (typeof n === "string" && n.startsWith("/") && !n.startsWith("//") ? n : "/markets");

// Constant-time-ish defence against user enumeration on login.
const DUMMY = "scrypt$00000000000000000000000000000000$" + "0".repeat(128);

export async function registerAction(_: FormState, fd: FormData): Promise<FormState> {
  const ip = clientIp(await headers());
  if (!(await rateLimit(`register:${ip}`, 8, 3600)).ok) return { error: "rate_limited" };
  const p = registerSchema.safeParse({ name: fd.get("name"), email: fd.get("email"), password: fd.get("password") });
  if (!p.success) return { error: p.error.issues[0].path[0] === "password" ? "weak_password" : p.error.issues[0].path[0] === "email" ? "invalid_email" : "invalid_input" };
  if (fd.get("terms") !== "on") return { error: "terms_required" };
  const exists = await db.select({ id: users.id }).from(users).where(eq(users.email, p.data.email)).limit(1);
  if (exists.length) return { error: "email_taken" };
  const role = adminEmails().includes(p.data.email) ? "admin" : "user";
  const [u] = await db.insert(users).values({ name: p.data.name, email: p.data.email, passwordHash: await hashPassword(p.data.password), role }).returning({ id: users.id });
  await db.insert(subscriptions).values({ userId: u.id }).onConflictDoNothing();
  await db.insert(userPrefs).values({ userId: u.id, locale: await getLocale(), theme: await getTheme() }).onConflictDoNothing();
  await createSession(u.id);
  redirect(safeNext(fd.get("next")));
}

export async function loginAction(_: FormState, fd: FormData): Promise<FormState> {
  const ip = clientIp(await headers());
  const p = loginSchema.safeParse({ email: fd.get("email"), password: fd.get("password") });
  if (!p.success) return { error: "invalid_credentials" };
  const rl1 = await rateLimit(`login:ip:${ip}`, 30, 900);
  const rl2 = await rateLimit(`login:email:${p.data.email}`, 8, 900);
  if (!rl1.ok || !rl2.ok) return { error: "rate_limited" };
  const [u] = await db.select().from(users).where(eq(users.email, p.data.email)).limit(1);
  const ok = await verifyPassword(p.data.password, u?.passwordHash ?? DUMMY);
  if (!u || !ok) return { error: "invalid_credentials" };
  if (adminEmails().includes(u.email) && u.role !== "admin") await db.update(users).set({ role: "admin" }).where(eq(users.id, u.id));
  await createSession(u.id);
  redirect(safeNext(fd.get("next")));
}

export async function logoutAction() {
  await destroySession();
  redirect("/");
}
