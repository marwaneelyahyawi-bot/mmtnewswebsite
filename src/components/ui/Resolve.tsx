import type { ReactNode } from "react";
import type { Result } from "@/data/types";
import { getT } from "@/i18n/server";
import { ui } from "@/i18n/ui";
import type { Tx } from "@/i18n";
import { EmptyState, ErrorState } from "./primitives";

/** Renders the right designed state for a provider Result: ok → children, empty → EmptyState, error → ErrorState. */
export async function Resolve<T>({ result, children, title, desc, ghost, action, icon }: {
  result: Result<T>; children: (data: T, asOf?: string) => ReactNode; title?: Tx; desc?: Tx; ghost?: ReactNode; action?: ReactNode; icon?: ReactNode;
}) {
  const { t } = await getT();
  if (result.status === "ok") return <>{children(result.data, result.asOf)}</>;
  if (result.status === "error") return <ErrorState title={t(ui.errorTitle)} desc={t(ui.errorDesc)} />;
  return <EmptyState title={t(title ?? ui.emptyTitle)} desc={t(desc ?? ui.emptyDesc)} ghost={ghost} action={action} icon={icon} />;
}
