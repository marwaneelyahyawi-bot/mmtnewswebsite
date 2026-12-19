import type { ReactNode } from "react";
import { and, count, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { notifications } from "@/db/schema";
import { AppShell } from "@/components/shell/AppShell";
import { Ticker } from "@/components/shell/Ticker";
import { Disclaimer } from "@/components/shell/Disclaimer";
import { getViewer } from "@/lib/viewer";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const v = await getViewer();
  let unread = 0;
  if (v.user) {
    const [r] = await db.select({ n: count() }).from(notifications).where(and(eq(notifications.userId, v.user.id), isNull(notifications.readAt)));
    unread = r?.n ?? 0;
  }
  return (
    <AppShell user={v.user ? { name: v.user.name, email: v.user.email, role: v.user.role } : null} plan={v.plan} unread={unread} ticker={<Ticker />}>
      <main id="main" className="mx-auto w-full max-w-[1240px] px-4 py-8 sm:px-8 sm:py-10">
        {children}
        <Disclaimer />
      </main>
    </AppShell>
  );
}
