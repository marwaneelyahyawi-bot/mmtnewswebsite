"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { L, type Tx } from "@/i18n";
import { useT } from "@/i18n/client";
import { cn } from "@/lib/utils";

const N: Record<string, { x: number; y: number; l: Tx }> = {
  inflation: { x: 12, y: 18, l: L("Inflation", "Inflation", "التضخم") },
  fed: { x: 34, y: 10, l: L("Fed policy", "Politique de la Fed", "سياسة الفيدرالي") },
  yields: { x: 56, y: 22, l: L("US yields", "Rendements US", "عوائد أمريكا") },
  usd: { x: 78, y: 12, l: L("US dollar", "Dollar US", "الدولار") },
  gold: { x: 90, y: 38, l: L("Gold", "Or", "الذهب") },
  equities: { x: 70, y: 50, l: L("Equities", "Actions", "الأسهم") },
  oil: { x: 40, y: 56, l: L("Oil", "Pétrole", "النفط") },
  china: { x: 14, y: 62, l: L("China growth", "Croissance chinoise", "النمو الصيني") },
  risk: { x: 48, y: 86, l: L("Risk appetite", "Appétit du risque", "شهية المخاطرة") },
  jpy: { x: 82, y: 78, l: L("Japanese yen", "Yen japonais", "الين الياباني") },
  ecb: { x: 20, y: 90, l: L("ECB", "BCE", "المركزي الأوروبي") },
  eur: { x: 62, y: 66, l: L("Euro", "Euro", "اليورو") },
};
const E: [string, string, Tx][] = [
  ["inflation", "fed", L("Persistent inflation pushes the Fed toward tighter policy; cooling inflation opens room to ease.", "Une inflation persistante pousse la Fed vers un durcissement ; son recul laisse de la marge pour assouplir.", "التضخم المستمر يدفع الفيدرالي نحو تشديد السياسة، وتراجعه يفتح مجالًا للتيسير.")],
  ["fed", "yields", L("Expected policy rates anchor Treasury yields.", "Les taux directeurs anticipés ancrent les rendements du Trésor.", "توقعات الفائدة ترسّخ عوائد سندات الخزانة.")],
  ["yields", "usd", L("Higher US yields raise the return on dollar assets, which tends to attract capital to the dollar.", "Des rendements US plus élevés augmentent le rendement des actifs en dollar, attirant en général les capitaux.", "ارتفاع العوائد الأمريكية يرفع عائد أصول الدولار ويجذب رؤوس الأموال عادةً.")],
  ["usd", "gold", L("A stronger dollar makes gold dearer for other currencies and tends to weigh on it.", "Un dollar plus fort renchérit l'or pour les autres devises et pèse en général dessus.", "قوة الدولار تجعل الذهب أغلى للعملات الأخرى وتضغط عليه عادةً.")],
  ["yields", "gold", L("Higher real yields raise the opportunity cost of holding gold, which pays no interest.", "Des rendements réels plus élevés augmentent le coût d'opportunité de l'or, qui ne rapporte rien.", "ارتفاع العوائد الحقيقية يرفع كلفة الفرصة البديلة للذهب الذي لا يدرّ عائدًا.")],
  ["yields", "equities", L("Higher yields discount future profits more, weighing most on growth stocks.", "Des rendements plus élevés actualisent davantage les profits futurs, pesant surtout sur les valeurs de croissance.", "ارتفاع العوائد يخصم الأرباح المستقبلية أكثر، ويضغط أكثر على أسهم النمو.")],
  ["usd", "oil", L("Oil is priced in dollars: a stronger dollar can dampen demand from other regions.", "Le pétrole étant coté en dollars, un dollar fort peut freiner la demande des autres régions.", "النفط مسعّر بالدولار، وقوة الدولار قد تكبح طلب المناطق الأخرى.")],
  ["china", "oil", L("China is the largest crude importer, so its activity shapes demand expectations.", "La Chine est le premier importateur de brut : son activité façonne les attentes de demande.", "الصين أكبر مستورد للخام، ونشاطها يشكل توقعات الطلب.")],
  ["oil", "inflation", L("Energy prices feed headline inflation, closing the loop back to central banks.", "Les prix de l'énergie alimentent l'inflation globale, bouclant la boucle vers les banques centrales.", "أسعار الطاقة تغذي التضخم العام فتعود الحلقة إلى البنوك المركزية.")],
  ["risk", "equities", L("Risk appetite lifts or drains demand for equities.", "L'appétit pour le risque soutient ou assèche la demande d'actions.", "شهية المخاطرة ترفع الطلب على الأسهم أو تستنزفه.")],
  ["risk", "jpy", L("In risk-off phases the yen often strengthens as funding trades are unwound.", "En phase d'aversion au risque, le yen se renforce souvent avec le débouclage des opérations de financement.", "في مراحل الابتعاد عن المخاطرة يقوى الين غالبًا مع تصفية صفقات التمويل.")],
  ["yields", "jpy", L("A wider US-Japan yield gap tends to weigh on the yen.", "Un écart de rendement US-Japon plus large pèse en général sur le yen.", "اتساع فجوة العائد بين أمريكا واليابان يضغط على الين عادةً.")],
  ["ecb", "eur", L("ECB guidance shapes euro rate expectations and the currency.", "Les indications de la BCE façonnent les anticipations de taux en euro et la devise.", "توجيهات المركزي الأوروبي تشكل توقعات فائدة اليورو والعملة.")],
  ["eur", "usd", L("The euro is the biggest weight in the dollar index, so euro moves feed into it.", "L'euro est le plus gros poids de l'indice dollar : ses mouvements s'y répercutent.", "اليورو أكبر وزن في مؤشر الدولار، فتنعكس حركته عليه.")],
];

export function InterconnectionMap() {
  const { t } = useT();
  const [sel, setSel] = useState<string>("yields");
  const edges = E.filter(([a, b]) => a === sel || b === sel);
  return (
    <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
      <div className="card relative aspect-[4/3] overflow-hidden p-2">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
          <defs><marker id="ar" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L6,3 L0,6 z" fill="var(--gold)" /></marker></defs>
          {E.map(([a, b], i) => { const on = a === sel || b === sel; return <line key={i} x1={N[a].x} y1={N[a].y} x2={N[b].x} y2={N[b].y} stroke={on ? "var(--gold)" : "var(--line)"} strokeWidth={on ? 0.55 : 0.3} strokeDasharray={on ? "1.5 1.2" : undefined} markerEnd={on ? "url(#ar)" : undefined} vectorEffect="non-scaling-stroke" style={on ? { animation: "dash-flow 1.6s linear infinite" } : undefined} />; })}
        </svg>
        {Object.entries(N).map(([id, n]) => (
          <button key={id} onClick={() => setSel(id)} aria-pressed={sel === id} style={{ left: `${n.x}%`, top: `${n.y}%` }}
            className={cn("absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium transition rtl:translate-x-1/2", sel === id ? "border-gold bg-gold text-on-gold shadow-[0_0_30px_-4px_var(--gold)]" : "border-line bg-surface text-muted hover:border-gold/60 hover:text-fg")}>{t(n.l)}</button>
        ))}
      </div>
      <div className="card p-6">
        <h2 className="font-display text-2xl font-semibold text-gold">{t(N[sel].l)}</h2>
        <p className="mb-4 mt-1 text-xs text-faint">{t(L("How it connects to the rest of the system", "Comment il se relie au reste du système", "كيف يرتبط ببقية المنظومة"))}</p>
        <AnimatePresence mode="wait">
          <motion.ul key={sel} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
            {edges.map(([a, b, why], i) => (
              <li key={i} className="text-sm leading-relaxed"><span className="font-medium">{t(N[a].l)} <span className="text-gold rtl:hidden">→</span><span className="hidden text-gold rtl:inline">←</span> {t(N[b].l)}</span><br /><span className="text-muted">{t(why)}</span></li>
            ))}
          </motion.ul>
        </AnimatePresence>
      </div>
    </div>
  );
}
