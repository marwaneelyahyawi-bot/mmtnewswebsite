import { DISCLAIMER } from "@/config/site";
import { getT } from "@/i18n/server";
import { ui } from "@/i18n/ui";
import { Info } from "@/components/ui/icons";

export async function Disclaimer() {
  const { t } = await getT();
  return (
    <aside className="mt-14 flex gap-3 rounded-2xl border border-line bg-surface/50 p-4 text-xs leading-relaxed text-muted" aria-label={t(ui.disclaimerTitle)}>
      <Info className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
      <p><strong className="text-fg">{t(ui.disclaimerTitle)}. </strong>{t(DISCLAIMER)}</p>
    </aside>
  );
}
