// MARKET REGISTRY. To add a market: append one object to MARKETS (see MAINTENANCE.md).
// Everything here is EDUCATIONAL STRUCTURE (what drives a market and why). No prices, no forecasts.
import { L, type Tx } from "@/i18n";

export type MarketCategory = "metals" | "forex" | "dollar" | "energy" | "index";

export interface CentralBank { id: string; name: Tx; short: string; currency: string; country: string }
export const CENTRAL_BANKS: Record<string, CentralBank> = {
  fed: { id: "fed", short: "Fed", currency: "USD", country: "US", name: L("Federal Reserve", "Réserve fédérale", "الاحتياطي الفيدرالي") },
  ecb: { id: "ecb", short: "ECB", currency: "EUR", country: "EU", name: L("European Central Bank", "Banque centrale européenne", "البنك المركزي الأوروبي") },
  boe: { id: "boe", short: "BoE", currency: "GBP", country: "GB", name: L("Bank of England", "Banque d'Angleterre", "بنك إنجلترا") },
  boj: { id: "boj", short: "BoJ", currency: "JPY", country: "JP", name: L("Bank of Japan", "Banque du Japon", "بنك اليابان") },
  snb: { id: "snb", short: "SNB", currency: "CHF", country: "CH", name: L("Swiss National Bank", "Banque nationale suisse", "البنك الوطني السويسري") },
  rba: { id: "rba", short: "RBA", currency: "AUD", country: "AU", name: L("Reserve Bank of Australia", "Banque de réserve d'Australie", "بنك الاحتياطي الأسترالي") },
  boc: { id: "boc", short: "BoC", currency: "CAD", country: "CA", name: L("Bank of Canada", "Banque du Canada", "بنك كندا") },
  rbnz: { id: "rbnz", short: "RBNZ", currency: "NZD", country: "NZ", name: L("Reserve Bank of New Zealand", "Banque de réserve de Nouvelle-Zélande", "بنك الاحتياطي النيوزيلندي") },
};
export const CB_LIST = Object.values(CENTRAL_BANKS);
export const CURRENCIES = ["USD", "EUR", "GBP", "JPY", "CHF", "AUD", "CAD", "NZD"] as const;
export const COUNTRIES: Record<string, Tx> = {
  US: L("United States", "États-Unis", "الولايات المتحدة"),
  EU: L("Euro area", "Zone euro", "منطقة اليورو"),
  GB: L("United Kingdom", "Royaume-Uni", "المملكة المتحدة"),
  JP: L("Japan", "Japon", "اليابان"),
  CH: L("Switzerland", "Suisse", "سويسرا"),
  AU: L("Australia", "Australie", "أستراليا"),
  CA: L("Canada", "Canada", "كندا"),
  NZ: L("New Zealand", "Nouvelle-Zélande", "نيوزيلندا"),
  CN: L("China", "Chine", "الصين"),
  DE: L("Germany", "Allemagne", "ألمانيا"),
};
export const CURRENCY_COUNTRY: Record<string, string> = { USD: "US", EUR: "EU", GBP: "GB", JPY: "JP", CHF: "CH", AUD: "AU", CAD: "CA", NZD: "NZ" };

export const CATEGORIES: Record<MarketCategory, Tx> = {
  metals: L("Metals", "Métaux", "المعادن"),
  forex: L("Forex", "Forex", "الفوركس"),
  dollar: L("Dollar index", "Indice dollar", "مؤشر الدولار"),
  energy: L("Energy", "Énergie", "الطاقة"),
  index: L("Indices", "Indices", "المؤشرات"),
};

export interface Driver { id: string; title: Tx; indicators: string[] }
export const DRIVERS: Record<string, Driver> = {
  us_rates: { id: "us_rates", indicators: ["rate_decision", "cpi"], title: L("US interest rates & the Fed path", "Taux américains et trajectoire de la Fed", "الفائدة الأمريكية ومسار الفيدرالي") },
  us_inflation: { id: "us_inflation", indicators: ["cpi", "pce", "ppi"], title: L("US inflation", "Inflation américaine", "التضخم الأمريكي") },
  us_labour: { id: "us_labour", indicators: ["nfp", "unemployment", "jobless_claims"], title: L("US labour market", "Marché du travail américain", "سوق العمل الأمريكي") },
  us_growth: { id: "us_growth", indicators: ["gdp", "retail_sales", "pmi"], title: L("US growth", "Croissance américaine", "النمو الأمريكي") },
  real_yields: { id: "real_yields", indicators: ["cpi", "rate_decision"], title: L("Real yields", "Rendements réels", "العوائد الحقيقية") },
  usd_trend: { id: "usd_trend", indicators: ["nfp", "cpi"], title: L("The broad US dollar trend", "La tendance générale du dollar", "اتجاه الدولار العام") },
  risk: { id: "risk", indicators: ["pmi", "gdp"], title: L("Global risk appetite", "Appétit mondial pour le risque", "شهية المخاطرة العالمية") },
  geopolitics: { id: "geopolitics", indicators: [], title: L("Geopolitics & safe-haven demand", "Géopolitique et valeurs refuges", "الجيوسياسة والطلب على الملاذات") },
  ecb: { id: "ecb", indicators: ["cpi", "pmi", "rate_decision"], title: L("ECB policy & euro-area data", "Politique de la BCE et données de la zone euro", "سياسة المركزي الأوروبي وبيانات اليورو") },
  boe: { id: "boe", indicators: ["cpi", "gdp", "rate_decision"], title: L("BoE policy & UK data", "Politique de la BoE et données britanniques", "سياسة بنك إنجلترا وبيانات بريطانيا") },
  boj: { id: "boj", indicators: ["cpi", "rate_decision"], title: L("BoJ policy & the rate gap", "Politique de la BoJ et écart de taux", "سياسة بنك اليابان وفجوة الفائدة") },
  snb: { id: "snb", indicators: ["cpi", "rate_decision"], title: L("SNB policy & safe-haven flows", "Politique de la BNS et flux refuges", "سياسة البنك السويسري وتدفقات الملاذ") },
  rba_china: { id: "rba_china", indicators: ["cpi", "pmi"], title: L("RBA policy & China demand", "Politique de la RBA et demande chinoise", "سياسة بنك أستراليا والطلب الصيني") },
  boc_oil: { id: "boc_oil", indicators: ["cpi", "crude_inventories"], title: L("BoC policy & oil prices", "Politique de la BoC et prix du pétrole", "سياسة بنك كندا وأسعار النفط") },
  rbnz: { id: "rbnz", indicators: ["cpi", "rate_decision"], title: L("RBNZ policy & export prices", "Politique de la RBNZ et prix à l'export", "سياسة بنك نيوزيلندا وأسعار الصادرات") },
  china: { id: "china", indicators: ["pmi", "gdp"], title: L("China growth", "Croissance chinoise", "النمو الصيني") },
  oil_supply: { id: "oil_supply", indicators: ["crude_inventories"], title: L("Oil supply & OPEC+", "Offre de pétrole et OPEP+", "إمدادات النفط وأوبك+") },
  oil_demand: { id: "oil_demand", indicators: ["crude_inventories", "pmi", "gdp"], title: L("Oil demand & inventories", "Demande de pétrole et stocks", "الطلب على النفط والمخزونات") },
  earnings: { id: "earnings", indicators: ["gdp", "retail_sales"], title: L("Corporate earnings", "Résultats des entreprises", "أرباح الشركات") },
  eu_industry: { id: "eu_industry", indicators: ["pmi", "gdp"], title: L("European industry & energy costs", "Industrie européenne et coûts de l'énergie", "الصناعة الأوروبية وتكاليف الطاقة") },
};

export interface Market {
  slug: string;
  symbol: string;
  name: Tx;
  category: MarketCategory;
  currencies: string[];
  centralBanks: string[];
  overview: Tx;
  drivers: [string, Tx][]; // [driver id, market-specific explanation]
  indicators: string[];
  related: string[];
  finnhub?: string; // DATA-SLOT: provider symbol for the price feed (Finnhub format)
}

export const MARKETS: Market[] = [
  {
    slug: "xau-usd", symbol: "XAU/USD", category: "metals", currencies: ["USD"], centralBanks: ["fed"], finnhub: "OANDA:XAU_USD",
    name: L("Gold", "Or", "الذهب"),
    overview: L("Gold is priced in US dollars and pays no interest, so it responds to the cost of holding cash, the strength of the dollar and the level of global uncertainty.", "L'or est coté en dollars et ne rapporte aucun intérêt : il réagit au coût de détention du cash, à la force du dollar et au niveau d'incertitude mondiale.", "يُسعَّر الذهب بالدولار ولا يدرّ فائدة، لذلك يتأثر بتكلفة الاحتفاظ بالنقد وقوة الدولار ومستوى عدم اليقين العالمي."),
    drivers: [
      ["real_yields", L("Gold pays nothing, so when inflation-adjusted yields rise, holding it costs more in forgone income. Falling real yields tend to ease that pressure.", "L'or ne rapporte rien : quand les rendements réels montent, le coût d'opportunité augmente. Une baisse des rendements réels allège cette pression.", "الذهب لا يدرّ عائدًا، فعندما ترتفع العوائد الحقيقية تزداد كلفة الاحتفاظ به. وانخفاضها يخفف هذا الضغط.")],
      ["usd_trend", L("Because gold is priced in dollars, a stronger dollar makes it dearer for holders of other currencies and tends to weigh on it; a softer dollar tends to help.", "L'or étant coté en dollars, un dollar fort le rend plus cher pour les autres devises et pèse en général ; un dollar faible aide plutôt.", "بما أن الذهب مسعّر بالدولار، فقوة الدولار تجعله أغلى لحاملي العملات الأخرى وتضغط عليه غالبًا، وضعفه يدعمه غالبًا.")],
      ["geopolitics", L("In periods of stress, investors often seek assets seen as a store of value, so conflict and financial-stability headlines can matter.", "En période de stress, les investisseurs recherchent des réserves de valeur : conflits et tensions financières comptent.", "في أوقات التوتر يبحث المستثمرون عن مخازن للقيمة، لذا قد تهم أخبار النزاعات والاستقرار المالي.")],
    ],
    indicators: ["cpi", "pce", "nfp", "rate_decision"], related: ["dxy", "eur-usd", "usd-jpy", "spx500"],
  },
  {
    slug: "eur-usd", symbol: "EUR/USD", category: "forex", currencies: ["EUR", "USD"], centralBanks: ["ecb", "fed"], finnhub: "OANDA:EUR_USD",
    name: L("Euro / US Dollar", "Euro / Dollar US", "اليورو / الدولار"),
    overview: L("The world's most traded currency pair. Its story is largely the gap between ECB and Fed policy, and the relative strength of the euro-area and US economies.", "La paire de devises la plus échangée au monde. Son histoire tient surtout à l'écart entre les politiques de la BCE et de la Fed et à la vigueur relative des économies.", "أكثر أزواج العملات تداولًا في العالم. قصتها هي الفجوة بين سياستي المركزي الأوروبي والفيدرالي والقوة النسبية للاقتصادين."),
    drivers: [
      ["ecb", L("Euro-area inflation and ECB guidance shape expectations for euro interest rates, one half of the pair's rate gap.", "L'inflation de la zone euro et les indications de la BCE façonnent les attentes de taux en euro, une moitié de l'écart de taux.", "تضخم منطقة اليورو وتوجيهات المركزي الأوروبي يشكلان توقعات فائدة اليورو، وهي نصف فجوة الفائدة.")],
      ["us_rates", L("When markets expect the Fed to keep rates higher for longer than the ECB, the gap tends to favour the dollar, and the reverse when the gap narrows.", "Quand les marchés attendent des taux de la Fed plus élevés plus longtemps que ceux de la BCE, l'écart favorise le dollar ; l'inverse si l'écart se réduit.", "عندما تتوقع الأسواق فائدة أعلى لفترة أطول لدى الفيدرالي مقارنة بالأوروبي، تميل الفجوة لصالح الدولار والعكس عند تضيقها.")],
      ["eu_industry", L("German industry, trade and energy costs feed into euro-area growth and sentiment toward the euro.", "L'industrie allemande, le commerce et les coûts énergétiques influencent la croissance et la perception de l'euro.", "الصناعة الألمانية والتجارة وتكاليف الطاقة تؤثر في نمو منطقة اليورو ونظرة السوق لليورو.")],
    ],
    indicators: ["cpi", "pmi", "nfp", "rate_decision"], related: ["dxy", "gbp-usd", "usd-chf", "dax"],
  },
  {
    slug: "gbp-usd", symbol: "GBP/USD", category: "forex", currencies: ["GBP", "USD"], centralBanks: ["boe", "fed"], finnhub: "OANDA:GBP_USD",
    name: L("British Pound / US Dollar", "Livre sterling / Dollar US", "الجنيه الإسترليني / الدولار"),
    overview: L("Often called 'Cable'. UK inflation, wages and Bank of England guidance compete with US data for control of the narrative.", "Surnommée « Cable ». Inflation et salaires britanniques et indications de la BoE rivalisent avec les données américaines.", "تُعرف بـ«كايبل». يتنافس تضخم بريطانيا والأجور وتوجيهات بنك إنجلترا مع البيانات الأمريكية على توجيه السوق."),
    drivers: [
      ["boe", L("UK services inflation and wage growth are closely watched because they influence how long the BoE keeps policy restrictive.", "L'inflation des services et les salaires au Royaume-Uni sont suivis de près : ils influencent la durée d'une politique restrictive.", "تضخم الخدمات ونمو الأجور في بريطانيا تحت المراقبة لأنهما يحددان مدة بقاء السياسة مشددة.")],
      ["us_rates", L("Shifts in Fed expectations move the dollar side of the pair regardless of UK news.", "Les changements d'anticipations sur la Fed font bouger le côté dollar de la paire, quelles que soient les nouvelles britanniques.", "تغيّر توقعات الفيدرالي يحرك جانب الدولار بغض النظر عن الأخبار البريطانية.")],
      ["risk", L("Sterling can behave as a higher-beta currency, tending to soften when global risk appetite falls.", "La livre se comporte parfois en devise à bêta élevé, tendant à faiblir quand l'appétit pour le risque recule.", "قد يتصرف الإسترليني كعملة عالية الحساسية فيميل للضعف عند تراجع شهية المخاطرة.")],
    ],
    indicators: ["cpi", "gdp", "nfp", "rate_decision"], related: ["eur-usd", "dxy", "usd-chf"],
  },
  {
    slug: "usd-jpy", symbol: "USD/JPY", category: "forex", currencies: ["USD", "JPY"], centralBanks: ["fed", "boj"], finnhub: "OANDA:USD_JPY",
    name: L("US Dollar / Japanese Yen", "Dollar US / Yen japonais", "الدولار / الين الياباني"),
    overview: L("A pair defined by the yield gap between the US and Japan, and by the yen's role as a funding and safe-haven currency.", "Une paire définie par l'écart de rendement entre les États-Unis et le Japon et par le rôle du yen comme devise de financement et refuge.", "زوج تحدده فجوة العائد بين أمريكا واليابان ودور الين كعملة تمويل وملاذ."),
    drivers: [
      ["us_rates", L("USD/JPY has long been sensitive to US Treasury yields: rising yields widen the gap with Japan and tend to support the pair.", "L'USD/JPY est sensible aux rendements du Trésor US : leur hausse élargit l'écart avec le Japon et soutient en général la paire.", "يتأثر الزوج بعوائد سندات الخزانة الأمريكية؛ ارتفاعها يوسّع الفجوة مع اليابان ويدعم الزوج عادةً.")],
      ["boj", L("Any change in Bank of Japan policy or yield-curve guidance alters how attractive the yen is to hold.", "Tout changement de politique ou de contrôle de la courbe de la BoJ modifie l'attrait du yen.", "أي تغيير في سياسة بنك اليابان أو توجيه منحنى العائد يغيّر جاذبية الين.")],
      ["risk", L("In sharp risk-off episodes the yen can strengthen as funding trades are unwound.", "Lors de fortes phases d'aversion au risque, le yen peut se renforcer avec le débouclage des opérations de financement.", "في موجات الابتعاد الحاد عن المخاطرة قد يقوى الين مع تصفية صفقات التمويل.")],
    ],
    indicators: ["cpi", "nfp", "rate_decision", "pce"], related: ["dxy", "xau-usd", "nas100"],
  },
  {
    slug: "usd-chf", symbol: "USD/CHF", category: "forex", currencies: ["USD", "CHF"], centralBanks: ["fed", "snb"], finnhub: "OANDA:USD_CHF",
    name: L("US Dollar / Swiss Franc", "Dollar US / Franc suisse", "الدولار / الفرنك السويسري"),
    overview: L("The franc is a classic safe-haven currency backed by a stable economy and low inflation, so this pair mixes US policy with global risk mood.", "Le franc est une valeur refuge classique, soutenu par une économie stable et une faible inflation : la paire mêle politique américaine et humeur du risque.", "الفرنك ملاذ آمن تقليدي مدعوم باقتصاد مستقر وتضخم منخفض، فيجمع الزوج بين السياسة الأمريكية ومزاج المخاطرة."),
    drivers: [
      ["snb", L("Swiss inflation is usually low, so SNB decisions focus on the franc's strength and may involve currency intervention.", "L'inflation suisse est généralement faible : la BNS surveille la force du franc et peut intervenir sur le change.", "التضخم السويسري منخفض عادةً، فتركز قرارات البنك على قوة الفرنك وقد تشمل التدخل في العملة.")],
      ["us_rates", L("US rate expectations drive the dollar side; the franc's low yield makes the gap highly visible.", "Les anticipations de taux US pilotent le côté dollar ; le faible rendement du franc rend l'écart très visible.", "توقعات الفائدة الأمريكية تحرك جانب الدولار، وانخفاض عائد الفرنك يجعل الفجوة واضحة.")],
      ["geopolitics", L("Safe-haven demand can lift the franc during European or global stress.", "La demande de valeurs refuges peut soutenir le franc en période de stress européen ou mondial.", "قد يرتفع الطلب على الملاذ الآمن فيدعم الفرنك في أوقات التوتر الأوروبي أو العالمي.")],
    ],
    indicators: ["cpi", "nfp", "rate_decision"], related: ["eur-usd", "dxy", "xau-usd"],
  },
  {
    slug: "aud-usd", symbol: "AUD/USD", category: "forex", currencies: ["AUD", "USD"], centralBanks: ["rba", "fed"], finnhub: "OANDA:AUD_USD",
    name: L("Australian Dollar / US Dollar", "Dollar australien / Dollar US", "الدولار الأسترالي / الدولار"),
    overview: L("A commodity currency: Australia exports metals and energy, with China as the largest buyer, so global growth sentiment matters.", "Une devise de matières premières : l'Australie exporte métaux et énergie, la Chine étant le premier acheteur.", "عملة سلعية: تصدّر أستراليا المعادن والطاقة والصين أكبر مشترٍ، لذا تهم معنويات النمو العالمي."),
    drivers: [
      ["rba_china", L("Chinese demand for iron ore and other exports links Australia's income to China's economic data.", "La demande chinoise de minerai de fer relie les revenus australiens aux données économiques de la Chine.", "الطلب الصيني على خام الحديد يربط دخل أستراليا ببيانات الاقتصاد الصيني.")],
      ["risk", L("As a growth-sensitive currency, the Aussie tends to benefit when risk appetite is strong.", "Sensible à la croissance, le dollar australien profite en général d'un fort appétit pour le risque.", "كعملة حساسة للنمو يستفيد الأسترالي عادةً من شهية المخاطرة القوية.")],
      ["us_rates", L("The Fed-versus-RBA rate gap shapes the pair's yield appeal.", "L'écart de taux Fed/RBA détermine l'attrait en rendement de la paire.", "فجوة الفائدة بين الفيدرالي وبنك أستراليا تحدد جاذبية العائد.")],
    ],
    indicators: ["cpi", "pmi", "nfp"], related: ["nzd-usd", "xau-usd", "dxy"],
  },
  {
    slug: "usd-cad", symbol: "USD/CAD", category: "forex", currencies: ["USD", "CAD"], centralBanks: ["fed", "boc"], finnhub: "OANDA:USD_CAD",
    name: L("US Dollar / Canadian Dollar", "Dollar US / Dollar canadien", "الدولار / الدولار الكندي"),
    overview: L("Canada is a major oil exporter and the US is its biggest trading partner, so oil prices, US demand and two central banks all play a part.", "Le Canada est un grand exportateur de pétrole et les États-Unis son premier partenaire : pétrole, demande américaine et deux banques centrales comptent.", "كندا مصدّر كبير للنفط وأمريكا شريكها التجاري الأول، فتؤثر أسعار النفط والطلب الأمريكي والبنكان المركزيان."),
    drivers: [
      ["boc_oil", L("Higher oil prices tend to support Canada's terms of trade and the Canadian dollar, while BoC guidance sets the rate backdrop.", "Un pétrole plus cher soutient en général les termes de l'échange canadiens ; la BoC fixe le cadre de taux.", "ارتفاع النفط يدعم عادةً شروط التبادل التجاري الكندية، وتوجيهات بنك كندا تحدد خلفية الفائدة.")],
      ["us_rates", L("Fed expectations move the dollar leg of the pair.", "Les anticipations sur la Fed font bouger la jambe dollar de la paire.", "توقعات الفيدرالي تحرك جانب الدولار في الزوج.")],
      ["us_growth", L("Strong US demand is generally positive for Canadian exports.", "Une demande américaine solide est généralement favorable aux exportations canadiennes.", "الطلب الأمريكي القوي إيجابي عمومًا للصادرات الكندية.")],
    ],
    indicators: ["cpi", "crude_inventories", "nfp"], related: ["wti", "brent", "dxy"],
  },
  {
    slug: "nzd-usd", symbol: "NZD/USD", category: "forex", currencies: ["NZD", "USD"], centralBanks: ["rbnz", "fed"], finnhub: "OANDA:NZD_USD",
    name: L("New Zealand Dollar / US Dollar", "Dollar néo-zélandais / Dollar US", "الدولار النيوزيلندي / الدولار"),
    overview: L("A small, open, export-driven economy with agriculture at its core, so global demand and RBNZ policy matter a lot.", "Petite économie ouverte tournée vers l'export, centrée sur l'agriculture : demande mondiale et politique de la RBNZ comptent beaucoup.", "اقتصاد صغير مفتوح يعتمد على التصدير والزراعة، لذا يهم الطلب العالمي وسياسة بنك نيوزيلندا."),
    drivers: [
      ["rbnz", L("RBNZ guidance and New Zealand inflation shape the local rate outlook; export prices influence income.", "Les indications de la RBNZ et l'inflation locale façonnent les taux ; les prix à l'export influencent les revenus.", "توجيهات البنك والتضخم المحلي يشكلان نظرة الفائدة، وأسعار الصادرات تؤثر في الدخل.")],
      ["china", L("China is a major buyer of New Zealand exports, linking the kiwi to Chinese demand.", "La Chine est un gros acheteur des exportations néo-zélandaises, liant le kiwi à la demande chinoise.", "الصين مشترٍ رئيسي لصادرات نيوزيلندا، ما يربط الكيوي بالطلب الصيني.")],
      ["risk", L("Like the Aussie, the kiwi tends to follow global risk appetite.", "Comme l'Australien, le kiwi suit en général l'appétit mondial pour le risque.", "مثل الأسترالي، يميل الكيوي لمتابعة شهية المخاطرة العالمية.")],
    ],
    indicators: ["cpi", "pmi", "nfp"], related: ["aud-usd", "dxy"],
  },
  {
    slug: "dxy", symbol: "DXY", category: "dollar", currencies: ["USD", "EUR", "JPY", "GBP", "CAD", "CHF"], centralBanks: ["fed", "ecb"], finnhub: "TVC:DXY",
    name: L("US Dollar Index", "Indice du dollar US", "مؤشر الدولار الأمريكي"),
    overview: L("A basket measuring the dollar against six major currencies. The euro is by far the largest weight, so EUR/USD and the DXY often mirror each other.", "Un panier mesurant le dollar face à six grandes devises. L'euro pèse de loin le plus, donc EUR/USD et DXY sont souvent en miroir.", "سلة تقيس الدولار أمام ست عملات رئيسية. اليورو هو الأكبر وزنًا بفارق كبير، لذا يعكس EUR/USD والمؤشر بعضهما غالبًا."),
    drivers: [
      ["us_rates", L("Relative interest-rate expectations are the backbone of dollar trends.", "Les anticipations de taux relatives sont l'ossature des tendances du dollar.", "توقعات الفائدة النسبية هي عماد اتجاهات الدولار.")],
      ["us_labour", L("Jobs data shape how long the Fed may keep policy tight.", "Les données d'emploi influencent la durée de la politique restrictive de la Fed.", "بيانات الوظائف تحدد المدة التي قد يُبقي فيها الفيدرالي سياسته مشددة.")],
      ["ecb", L("Because the euro dominates the basket, ECB expectations move the index too.", "L'euro dominant le panier, les anticipations sur la BCE font aussi bouger l'indice.", "لأن اليورو يهيمن على السلة، تحرك توقعات المركزي الأوروبي المؤشر أيضًا.")],
    ],
    indicators: ["cpi", "nfp", "rate_decision", "retail_sales"], related: ["eur-usd", "usd-jpy", "xau-usd"],
  },
  {
    slug: "wti", symbol: "WTI", category: "energy", currencies: ["USD"], centralBanks: ["fed"], finnhub: "OANDA:WTICO_USD",
    name: L("WTI Crude Oil", "Pétrole WTI", "خام غرب تكساس WTI"),
    overview: L("The US benchmark for crude oil. Supply decisions, weekly US inventories and the outlook for global demand drive its story.", "Le brut de référence américain. Décisions d'offre, stocks hebdomadaires américains et demande mondiale en dictent l'histoire.", "الخام المرجعي الأمريكي. تحركه قرارات الإمداد والمخزونات الأسبوعية الأمريكية وآفاق الطلب العالمي."),
    drivers: [
      ["oil_supply", L("Output choices by OPEC+ and US producers set how much oil reaches the market.", "Les choix de production de l'OPEP+ et des producteurs américains déterminent l'offre.", "قرارات الإنتاج لدى أوبك+ والمنتجين الأمريكيين تحدد حجم المعروض.")],
      ["oil_demand", L("Weekly US crude inventories give a regular read on whether supply is outpacing demand.", "Les stocks hebdomadaires américains montrent si l'offre dépasse la demande.", "مخزونات الخام الأمريكية الأسبوعية تعطي قراءة منتظمة عما إذا كان العرض يفوق الطلب.")],
      ["usd_trend", L("Oil is priced in dollars, so a stronger dollar can weigh on prices for foreign buyers.", "Le pétrole étant coté en dollars, un dollar fort peut peser sur les acheteurs étrangers.", "النفط مسعّر بالدولار، فقوة الدولار قد تضغط على المشترين الأجانب.")],
    ],
    indicators: ["crude_inventories", "pmi", "gdp"], related: ["brent", "usd-cad", "spx500"],
  },
  {
    slug: "brent", symbol: "BRENT", category: "energy", currencies: ["USD"], centralBanks: ["fed"], finnhub: "OANDA:BCO_USD",
    name: L("Brent Crude Oil", "Pétrole Brent", "خام برنت"),
    overview: L("The international oil benchmark, more exposed to Middle East, Europe and Asia dynamics than WTI.", "La référence internationale du pétrole, plus exposée au Moyen-Orient, à l'Europe et à l'Asie que le WTI.", "المرجع الدولي للنفط، وأكثر تأثرًا من WTI بديناميكيات الشرق الأوسط وأوروبا وآسيا."),
    drivers: [
      ["oil_supply", L("Policy by major producers and disruptions to shipping routes shape global supply.", "La politique des grands producteurs et les perturbations des routes maritimes façonnent l'offre mondiale.", "سياسات كبار المنتجين وتعطل طرق الشحن تشكل الإمدادات العالمية.")],
      ["geopolitics", L("Conflict in producing regions can add a risk premium to prices.", "Les conflits dans les régions productrices peuvent ajouter une prime de risque.", "النزاعات في مناطق الإنتاج قد تضيف علاوة مخاطر للأسعار.")],
      ["china", L("China is the largest crude importer, so its activity data are a key demand clue.", "La Chine est le premier importateur : ses données d'activité sont un indice clé de la demande.", "الصين أكبر مستورد للخام، وبيانات نشاطها مؤشر رئيسي للطلب.")],
    ],
    indicators: ["crude_inventories", "pmi", "gdp"], related: ["wti", "usd-cad", "dax"],
  },
  {
    slug: "us30", symbol: "US30", category: "index", currencies: ["USD"], centralBanks: ["fed"], finnhub: "OANDA:US30_USD",
    name: L("Dow Jones Industrial Average", "Dow Jones Industriel", "داو جونز الصناعي"),
    overview: L("An index of 30 large US companies, price-weighted, with a tilt toward industrials, finance and healthcare.", "Un indice de 30 grandes entreprises américaines pondéré par les prix, orienté industrie, finance et santé.", "مؤشر لـ30 شركة أمريكية كبرى موزون بالسعر، يميل إلى الصناعة والمالية والصحة."),
    drivers: [
      ["earnings", L("Results and guidance from large, mature companies set the tone for the index.", "Les résultats et perspectives de grandes entreprises matures donnent le ton à l'indice.", "نتائج وتوجيهات الشركات الكبرى الناضجة تحدد نبرة المؤشر.")],
      ["us_rates", L("Higher rates raise borrowing costs and discount future profits; falling rates ease both.", "Des taux plus élevés renchérissent le crédit et actualisent plus fortement les profits futurs ; une baisse allège les deux.", "ارتفاع الفائدة يزيد كلفة الاقتراض ويخفض القيمة الحالية للأرباح، وانخفاضها يخفف الأمرين.")],
      ["us_growth", L("Consumer spending and industrial activity feed directly into the index's constituents.", "Consommation et activité industrielle alimentent directement les composantes de l'indice.", "إنفاق المستهلك والنشاط الصناعي ينعكسان مباشرة على مكونات المؤشر.")],
    ],
    indicators: ["gdp", "retail_sales", "pmi", "cpi"], related: ["spx500", "nas100", "dxy"],
  },
  {
    slug: "nas100", symbol: "NAS100", category: "index", currencies: ["USD"], centralBanks: ["fed"], finnhub: "OANDA:NAS100_USD",
    name: L("Nasdaq 100", "Nasdaq 100", "ناسداك 100"),
    overview: L("Dominated by large technology and growth companies, whose valuations are especially sensitive to interest rates.", "Dominé par la technologie et la croissance, dont les valorisations sont très sensibles aux taux.", "تهيمن عليه شركات التكنولوجيا والنمو التي تتأثر تقييماتها كثيرًا بالفائدة."),
    drivers: [
      ["real_yields", L("Growth stocks earn much of their value far in the future, so rising real yields reduce what that future is worth today.", "Les valeurs de croissance tirent leur valeur du futur lointain : des rendements réels en hausse réduisent sa valeur actuelle.", "أسهم النمو تأتي قيمتها من المستقبل البعيد، وارتفاع العوائد الحقيقية يخفض قيمته الحالية.")],
      ["earnings", L("Technology earnings and investment themes, such as AI spending, drive sentiment.", "Résultats technologiques et thèmes d'investissement, comme les dépenses en IA, orientent le sentiment.", "أرباح التقنية وموضوعات الاستثمار مثل إنفاق الذكاء الاصطناعي توجه المعنويات.")],
      ["us_inflation", L("Inflation surprises change rate expectations and therefore valuations.", "Les surprises d'inflation modifient les attentes de taux, donc les valorisations.", "مفاجآت التضخم تغيّر توقعات الفائدة وبالتالي التقييمات.")],
    ],
    indicators: ["cpi", "pce", "rate_decision", "nfp"], related: ["spx500", "us30", "xau-usd"],
  },
  {
    slug: "spx500", symbol: "SPX500", category: "index", currencies: ["USD"], centralBanks: ["fed"], finnhub: "OANDA:SPX500_USD",
    name: L("S&P 500", "S&P 500", "إس آند بي 500"),
    overview: L("A broad, market-cap-weighted view of 500 large US companies, often treated as the barometer of US equities.", "Une vue large, pondérée par la capitalisation, de 500 grandes entreprises américaines, baromètre des actions US.", "نظرة واسعة موزونة بالقيمة السوقية لـ500 شركة أمريكية كبرى، ويُعد مقياسًا للأسهم الأمريكية."),
    drivers: [
      ["us_growth", L("Growth data shape expectations for sales and profits across the economy.", "Les données de croissance façonnent les attentes de ventes et de bénéfices.", "بيانات النمو تشكل توقعات المبيعات والأرباح عبر الاقتصاد.")],
      ["us_rates", L("The rate path affects both company financing costs and the valuation investors apply.", "La trajectoire des taux influe sur le coût de financement et la valorisation appliquée.", "مسار الفائدة يؤثر في كلفة تمويل الشركات والتقييم الذي يطبقه المستثمرون.")],
      ["earnings", L("Quarterly earnings seasons are regular moments when fundamentals are re-priced.", "Les saisons de résultats trimestriels sont des moments réguliers de revalorisation.", "مواسم الأرباح الفصلية لحظات منتظمة لإعادة تسعير الأساسيات.")],
    ],
    indicators: ["gdp", "cpi", "nfp", "pmi"], related: ["nas100", "us30", "dxy"],
  },
  {
    slug: "dax", symbol: "DAX", category: "index", currencies: ["EUR"], centralBanks: ["ecb"], finnhub: "OANDA:DE30_EUR",
    name: L("DAX 40 (Germany)", "DAX 40 (Allemagne)", "داكس 40 (ألمانيا)"),
    overview: L("Germany's leading index, packed with exporters in autos, chemicals and industry, so it follows global trade and euro-area conditions.", "Principal indice allemand, riche en exportateurs (auto, chimie, industrie) : il suit le commerce mondial et la zone euro.", "المؤشر الألماني الرئيسي، يضم مصدّرين في السيارات والكيماويات والصناعة، فيتبع التجارة العالمية وأوضاع منطقة اليورو."),
    drivers: [
      ["eu_industry", L("Manufacturing surveys and energy costs are central to the German outlook.", "Les enquêtes manufacturières et les coûts de l'énergie sont centraux pour l'Allemagne.", "مسوح التصنيع وتكاليف الطاقة محورية لآفاق ألمانيا.")],
      ["ecb", L("ECB rate decisions influence financing conditions and the euro, which in turn affects exporters.", "Les décisions de la BCE influencent le financement et l'euro, donc les exportateurs.", "قرارات المركزي الأوروبي تؤثر في شروط التمويل واليورو وبالتالي في المصدّرين.")],
      ["china", L("China is a key export destination for German industry.", "La Chine est une destination d'export clé pour l'industrie allemande.", "الصين وجهة تصدير رئيسية للصناعة الألمانية.")],
    ],
    indicators: ["pmi", "cpi", "gdp", "rate_decision"], related: ["eur-usd", "spx500", "brent"],
  },
];

export const getMarket = (slug: string) => MARKETS.find((m) => m.slug === slug);
export const marketsByCategory = () => {
  const out: Partial<Record<MarketCategory, Market[]>> = {};
  for (const m of MARKETS) (out[m.category] ??= []).push(m);
  return out;
};
