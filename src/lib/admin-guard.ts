import "server-only";
import { notFound, redirect } from "next/navigation";
import { getViewer } from "./viewer";

export async function requireAdminPage(next: string) {
  const v = await getViewer();
  if (!v.user) redirect(`/login?next=${next}`);
  if (v.user.role !== "admin") notFound();
  return v.user;
}
