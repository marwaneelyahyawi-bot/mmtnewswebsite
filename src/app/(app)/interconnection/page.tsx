import type { Metadata } from "next";
import { InterconnectionMap } from "@/components/interconnection/InterconnectionMap";
import { LockedPage } from "@/components/gate";
import { GhostGrid } from "@/components/ui/ghosts";
import { Card, PageHeader } from "@/components/ui/primitives";
import { L } from "@/i18n";
import { getT } from "@/i18n/server";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Global interconnection map" };

export default async function InterconnectionPage() {
  const { t } = await getT();
  const v = await getViewer();
  const title = t(L("Global interconnection map", "Carte des interconnexions mondiales", "خريطة الترابط العالمي"));
  const desc = t(L("Nothing moves alone. Select a node to see how inflation, central banks, yields, currencies, commodities and equities transmit to one another.", "Rien ne bouge isolément. Sélectionnez un nœud pour voir comment inflation, banques centrales, rendements, devises, matières premières et actions se transmettent les effets.", "لا شيء يتحرك وحده. اختر عقدة لترى كيف ينتقل الأثر بين التضخم والبنوك المركزية والعوائد والعملات والسلع والأسهم."));
  if (!v.can("interconnection")) return <LockedPage feature="interconnection" title={title} desc={desc} ghost={<Card className="p-6"><GhostGrid n={6} /></Card>} />;
  return (<><PageHeader eyebrow="Premium" title={title} desc={desc} /><InterconnectionMap /><p className="mt-4 text-xs text-faint">{t(L("These are general transmission mechanisms. Their strength varies over time.", "Ce sont des mécanismes de transmission généraux. Leur force varie dans le temps.", "هذه آليات انتقال عامة، وتتفاوت قوتها عبر الزمن."))}</p></>);
}
