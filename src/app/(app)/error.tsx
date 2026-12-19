"use client";
import { useT } from "@/i18n/client";
import { ui } from "@/i18n/ui";
import { btn, ErrorState } from "@/components/ui/primitives";

export default function AppError({ reset }: { error: Error; reset: () => void }) {
  const { t } = useT();
  return <ErrorState title={t(ui.errorTitle)} desc={t(ui.errorDesc)} action={<button className={btn("primary")} onClick={reset}>{t(ui.retry)}</button>} />;
}
