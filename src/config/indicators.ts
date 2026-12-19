// INDICATOR REGISTRY. Educational copy only. `match` links provider events (by title keywords) to an indicator.
// `fred` maps to a FRED series for the Historical Data page (DATA-SLOT: history provider).
import { L, type Tx } from "@/i18n";

export interface Indicator {
  id: string;
  short: string;
  name: Tx;
  freq: Tx;
  importance: 1 | 2 | 3;
  simple: Tx; // "Explain it like I'm new"
  detail: Tx;
  why: Tx;
  reading: Tx;
  markets: string[];
  match: string[];
  fred?: { series: string; unit: string };
}

export const INDICATORS: Indicator[] = [
  {
    id: "cpi", short: "CPI", importance: 3, markets: ["xau-usd", "eur-usd", "dxy", "nas100", "usd-jpy"], match: ["cpi", "consumer price", "inflation rate"],
    fred: { series: "CPIAUCSL", unit: "index" },
    name: L("Consumer Price Index (CPI)", "Indice des prix à la consommation (IPC)", "مؤشر أسعار المستهلك (CPI)"),
    freq: L("Monthly", "Mensuel", "شهري"),
    simple: L("Imagine a shopping basket with the things a typical family buys. CPI tracks how much that basket costs compared with last month or last year. If it costs more, prices are rising: that's inflation.", "Imaginez un panier avec ce qu'une famille achète. L'IPC suit combien il coûte par rapport au mois ou à l'année dernière. S'il coûte plus cher, les prix montent : c'est l'inflation.", "تخيّل سلة فيها ما تشتريه الأسرة عادةً. يتتبع المؤشر كم تكلفتها مقارنة بالشهر أو السنة الماضية. إن زادت الكلفة فالأسعار ترتفع: هذا هو التضخم."),
    detail: L("CPI measures the average change over time in prices paid by consumers for a fixed basket of goods and services. Headline CPI includes everything; core CPI excludes food and energy to show the underlying trend. It is published monthly, with month-on-month and year-on-year readings.", "L'IPC mesure l'évolution moyenne des prix payés par les consommateurs pour un panier fixe de biens et services. L'IPC global inclut tout ; l'IPC sous-jacent exclut alimentation et énergie pour montrer la tendance de fond. Publié chaque mois, en variation mensuelle et annuelle.", "يقيس المؤشر متوسط تغير الأسعار التي يدفعها المستهلكون لسلة ثابتة من السلع والخدمات. المؤشر العام يشمل كل شيء، أما الأساسي فيستثني الغذاء والطاقة ليُظهر الاتجاه الحقيقي. يصدر شهريًا بقراءة شهرية وسنوية."),
    why: L("Central banks aim to keep inflation near a target (often 2%). CPI therefore shapes expectations for interest rates, which sit behind currencies, gold and equity valuations.", "Les banques centrales visent une inflation proche d'une cible (souvent 2 %). L'IPC façonne donc les anticipations de taux, qui sous-tendent devises, or et valorisations.", "تستهدف البنوك المركزية تضخمًا قرب هدف (غالبًا 2%). لذلك يشكل المؤشر توقعات الفائدة التي تقف خلف العملات والذهب وتقييمات الأسهم."),
    reading: L("Markets react to the surprise, not the level: compare Actual with Forecast. A reading above forecast typically raises expectations of tighter policy; below forecast, the opposite. Core and month-on-month figures are often watched most.", "Les marchés réagissent à la surprise, pas au niveau : comparez Réel et Prévision. Un chiffre supérieur renforce en général les attentes de resserrement ; inférieur, l'inverse. Le sous-jacent et le mensuel sont souvent les plus suivis.", "تتفاعل الأسواق مع المفاجأة لا مع المستوى: قارن الفعلي بالمتوقع. قراءة أعلى من المتوقع ترفع عادةً توقعات التشديد وأقل منه العكس. غالبًا ما يُراقب الأساسي والشهري أكثر."),
  },
  {
    id: "pce", short: "Core PCE", importance: 3, markets: ["xau-usd", "dxy", "nas100", "spx500"], match: ["pce", "personal consumption expenditures price"],
    fred: { series: "PCEPILFE", unit: "index" },
    name: L("Core PCE Price Index", "Indice des prix PCE sous-jacent", "مؤشر أسعار الإنفاق الاستهلاكي الأساسي (PCE)"),
    freq: L("Monthly", "Mensuel", "شهري"),
    simple: L("Another way to measure inflation, and the one the US Federal Reserve prefers. 'Core' means we leave out food and energy because their prices jump around a lot.", "Une autre façon de mesurer l'inflation, celle que préfère la Fed. « Sous-jacent » signifie sans alimentation ni énergie, dont les prix varient beaucoup.", "طريقة أخرى لقياس التضخم، وهي المفضلة لدى الفيدرالي الأمريكي. «الأساسي» يعني استبعاد الغذاء والطاقة لأن أسعارهما تتقلب كثيرًا."),
    detail: L("The PCE price index tracks what households spend across the whole economy and adjusts its weights as people change their buying habits. The core version strips out food and energy.", "L'indice PCE suit les dépenses des ménages dans toute l'économie et ajuste ses pondérations quand les habitudes changent. La version sous-jacente exclut alimentation et énergie.", "يتتبع المؤشر إنفاق الأسر في الاقتصاد كله ويعدّل أوزانه مع تغير عادات الشراء. النسخة الأساسية تستثني الغذاء والطاقة."),
    why: L("It is the Fed's preferred inflation gauge, so it feeds directly into expectations about the policy rate.", "C'est la jauge d'inflation préférée de la Fed ; elle alimente directement les anticipations de taux directeur.", "هو مقياس التضخم المفضل للفيدرالي، فيغذي توقعات سعر الفائدة مباشرة."),
    reading: L("Compare to forecast and to the Fed's 2% objective. Persistent readings above target tend to delay rate cuts.", "Comparez à la prévision et à l'objectif de 2 % de la Fed. Des chiffres persistants au-dessus de la cible tendent à retarder les baisses de taux.", "قارنه بالتوقع وبهدف الفيدرالي 2%. القراءات المرتفعة باستمرار فوق الهدف تميل إلى تأخير خفض الفائدة."),
  },
  {
    id: "nfp", short: "NFP", importance: 3, markets: ["xau-usd", "eur-usd", "usd-jpy", "dxy", "spx500"], match: ["non farm", "nonfarm", "non-farm", "nfp"],
    fred: { series: "PAYEMS", unit: "thousands" },
    name: L("Non-Farm Payrolls (NFP)", "Créations d'emplois non agricoles (NFP)", "الوظائف غير الزراعية (NFP)"),
    freq: L("Monthly (first Friday)", "Mensuel (premier vendredi)", "شهري (أول جمعة)"),
    simple: L("It counts how many jobs the US economy added last month, outside farming. More jobs usually means a healthy economy; fewer jobs means it's cooling.", "Il compte combien d'emplois l'économie américaine a créés le mois dernier, hors agriculture. Plus d'emplois indique une économie saine ; moins, un ralentissement.", "يحصي عدد الوظائف التي أضافها الاقتصاد الأمريكي الشهر الماضي خارج الزراعة. وظائف أكثر تعني اقتصادًا صحيًا، وأقل تعني تباطؤًا."),
    detail: L("Published by the US Bureau of Labor Statistics, NFP is the monthly change in employed workers across most sectors. Reports also include unemployment, average hourly earnings and revisions to earlier months, all of which move the story.", "Publié par le BLS américain, le NFP mesure la variation mensuelle de l'emploi dans la plupart des secteurs. Le rapport inclut chômage, salaire horaire moyen et révisions, qui comptent tous.", "يصدره مكتب إحصاءات العمل الأمريكي ويقيس التغير الشهري في عدد العاملين في معظم القطاعات. يتضمن التقرير البطالة ومتوسط الأجر بالساعة والمراجعات، وكلها تؤثر في الصورة."),
    why: L("Jobs and wages influence consumer spending and inflation, which guide the Fed. It is one of the most market-moving releases of the month.", "Emploi et salaires influencent consommation et inflation, que suit la Fed. C'est l'une des publications qui font le plus bouger les marchés.", "الوظائف والأجور تؤثر في الإنفاق والتضخم اللذين يوجهان الفيدرالي، وهو من أكثر الإصدارات تحريكًا للأسواق."),
    reading: L("Look at the headline vs forecast, then wages and revisions. Strong jobs with hot wages can raise rate expectations; weak jobs can lower them.", "Regardez le chiffre principal vs prévision, puis salaires et révisions. Emploi solide et salaires élevés peuvent relever les attentes de taux ; l'inverse les baisse.", "انظر إلى الرقم الرئيسي مقابل التوقع ثم الأجور والمراجعات. وظائف قوية مع أجور مرتفعة قد ترفع توقعات الفائدة والضعف قد يخفضها."),
  },
  {
    id: "unemployment", short: "UNEMP", importance: 2, markets: ["dxy", "spx500", "eur-usd"], match: ["unemployment rate"],
    fred: { series: "UNRATE", unit: "%" },
    name: L("Unemployment Rate", "Taux de chômage", "معدل البطالة"),
    freq: L("Monthly", "Mensuel", "شهري"),
    simple: L("Out of everyone who wants a job, what share can't find one? A low number means plenty of work.", "Parmi ceux qui veulent un emploi, quelle part n'en trouve pas ? Un chiffre bas signifie beaucoup de travail.", "من بين كل من يريد عملًا، ما نسبة من لا يجد؟ الرقم المنخفض يعني توفر العمل."),
    detail: L("The percentage of the labour force that is jobless and actively looking for work. It lags the economic cycle, which is why it is read alongside payrolls and wage growth.", "Le pourcentage de la population active sans emploi et en recherche active. Il suit le cycle avec retard, d'où sa lecture avec les créations d'emplois et les salaires.", "نسبة القوة العاملة العاطلة التي تبحث عن عمل بنشاط. يتأخر عن الدورة الاقتصادية لذا يُقرأ مع الوظائف والأجور."),
    why: L("A tight labour market can add to wage and price pressure; a rising rate can point to economic weakness.", "Un marché du travail tendu peut alimenter les pressions salariales et de prix ; une hausse du chômage peut révéler une faiblesse.", "سوق عمل مشدود قد يزيد ضغوط الأجور والأسعار، وارتفاع البطالة قد يشير إلى ضعف."),
    reading: L("Small moves can matter when the reading is near a central bank's own forecast.", "De petites variations comptent quand le chiffre est proche des prévisions de la banque centrale.", "حتى التغيرات الصغيرة تهم عندما تقترب القراءة من توقعات البنك المركزي نفسه."),
  },
  {
    id: "gdp", short: "GDP", importance: 3, markets: ["spx500", "us30", "dax", "dxy"], match: ["gdp", "gross domestic product"],
    fred: { series: "GDPC1", unit: "bn chained 2017 USD" },
    name: L("Gross Domestic Product (GDP)", "Produit intérieur brut (PIB)", "الناتج المحلي الإجمالي (GDP)"),
    freq: L("Quarterly", "Trimestriel", "ربع سنوي"),
    simple: L("The total value of everything a country produces. If GDP grows, the economy is expanding; if it shrinks for a while, that's a recession.", "La valeur totale de tout ce qu'un pays produit. Si le PIB croît, l'économie s'étend ; s'il recule durablement, c'est une récession.", "القيمة الإجمالية لكل ما ينتجه بلد ما. إن نما فالاقتصاد يتوسع، وإن انكمش لفترة فهذا ركود."),
    detail: L("GDP sums consumer spending, business investment, government spending and net exports. It is released quarterly in several estimates (advance, second, third), each of which can revise the story.", "Le PIB additionne consommation, investissement, dépenses publiques et exportations nettes. Publié chaque trimestre en plusieurs estimations (avancée, deuxième, troisième) qui peuvent réviser le tableau.", "يجمع الناتج إنفاق المستهلك واستثمار الشركات والإنفاق الحكومي وصافي الصادرات. يصدر فصليًا بعدة تقديرات (مبدئي وثانٍ وثالث) قد تعدّل الصورة."),
    why: L("It is the broadest scorecard of economic health and shapes the outlook for earnings and policy.", "C'est le tableau de bord le plus large de la santé économique ; il influence bénéfices et politique monétaire.", "هو أوسع مقياس لصحة الاقتصاد ويشكل آفاق الأرباح والسياسة النقدية."),
    reading: L("The advance estimate and its components (consumption, investment) matter most. Because it looks backward, markets focus on how it changes expectations.", "L'estimation avancée et ses composantes comptent le plus. Rétrospectif, il importe surtout par son effet sur les attentes.", "التقدير المبدئي ومكوناته (الاستهلاك والاستثمار) هي الأهم. وبما أنه ينظر للخلف يركز السوق على تأثيره في التوقعات."),
  },
  {
    id: "rate_decision", short: "FOMC", importance: 3, markets: ["xau-usd", "eur-usd", "usd-jpy", "dxy", "nas100", "spx500"], match: ["interest rate decision", "fomc", "rate decision", "fed funds"],
    fred: { series: "FEDFUNDS", unit: "%" },
    name: L("Central Bank Rate Decision (e.g. FOMC)", "Décision de taux d'une banque centrale (ex. FOMC)", "قرار الفائدة للبنك المركزي (مثل FOMC)"),
    freq: L("About 8 times a year", "Environ 8 fois par an", "نحو 8 مرات في السنة"),
    simple: L("A central bank sets the price of borrowing money. When it raises rates, loans cost more and the economy slows; when it cuts, borrowing is cheaper and the economy is encouraged.", "La banque centrale fixe le prix de l'argent emprunté. Si elle monte les taux, le crédit coûte plus cher et l'économie ralentit ; si elle les baisse, l'économie est encouragée.", "يحدد البنك المركزي سعر الاقتراض. عندما يرفع الفائدة يصبح الاقتراض أغلى ويتباطأ الاقتصاد، وعندما يخفضها يصبح أرخص ويُشجَّع الاقتصاد."),
    detail: L("The FOMC is the US committee that sets the federal funds rate. Each decision comes with a statement, projections (the 'dot plot' every quarter) and a press conference. Other banks (ECB, BoE, BoJ…) publish equivalent decisions.", "Le FOMC est le comité américain qui fixe le taux des fonds fédéraux. Chaque décision s'accompagne d'un communiqué, de projections (le « dot plot » chaque trimestre) et d'une conférence de presse. Les autres banques publient des décisions équivalentes.", "FOMC هي اللجنة الأمريكية التي تحدد سعر الفائدة الفيدرالي. يرافق كل قرار بيان وتوقعات (مخطط النقاط كل ربع سنة) ومؤتمر صحفي. وتصدر البنوك الأخرى قرارات مماثلة."),
    why: L("Interest rates are the single most important price in the economy. Currencies, gold, bonds and equities all reprice around rate expectations.", "Le taux d'intérêt est le prix le plus important de l'économie. Devises, or, obligations et actions se repricent autour des anticipations de taux.", "سعر الفائدة هو أهم سعر في الاقتصاد. تعيد العملات والذهب والسندات والأسهم التسعير حول توقعات الفائدة."),
    reading: L("The decision is usually priced in already. The tone of the statement, the projections and the press conference are what can surprise.", "La décision est généralement déjà intégrée. Le ton du communiqué, les projections et la conférence peuvent surprendre.", "القرار يكون مسعّرًا غالبًا. المفاجأة تأتي من لهجة البيان والتوقعات والمؤتمر الصحفي."),
  },
  {
    id: "retail_sales", short: "Retail", importance: 2, markets: ["us30", "spx500", "dxy"], match: ["retail sales"],
    fred: { series: "RSAFS", unit: "mn USD" },
    name: L("Retail Sales", "Ventes au détail", "مبيعات التجزئة"),
    freq: L("Monthly", "Mensuel", "شهري"),
    simple: L("How much shoppers spent in stores and online this month. Since consumers drive most of the economy, it's a quick health check.", "Combien les consommateurs ont dépensé en magasin et en ligne ce mois-ci. Les ménages portant l'économie, c'est un bilan de santé rapide.", "كم أنفق المتسوقون في المتاجر وعبر الإنترنت هذا الشهر. وبما أن المستهلكين يقودون معظم الاقتصاد فهو فحص سريع لصحته."),
    detail: L("Total receipts at retail stores and online sellers. Analysts often watch the 'control group', which feeds into GDP calculations.", "Total des ventes des commerces et vendeurs en ligne. Les analystes suivent souvent le « groupe de contrôle », qui alimente le calcul du PIB.", "إجمالي إيرادات متاجر التجزئة والبائعين عبر الإنترنت. يتابع المحللون غالبًا «المجموعة الضابطة» لأنها تغذي حساب الناتج."),
    why: L("Consumer demand shapes growth, company earnings and inflation pressure.", "La demande des ménages façonne croissance, bénéfices et pressions inflationnistes.", "طلب المستهلك يشكل النمو وأرباح الشركات وضغوط التضخم."),
    reading: L("Compare to forecast, and remember prices: strong nominal sales can simply reflect inflation.", "Comparez à la prévision et pensez aux prix : de fortes ventes nominales peuvent refléter l'inflation.", "قارن بالتوقع وتذكّر الأسعار: المبيعات الاسمية القوية قد تعكس التضخم فقط."),
  },
  {
    id: "pmi", short: "PMI", importance: 2, markets: ["dax", "eur-usd", "aud-usd", "brent"], match: ["pmi", "purchasing managers", "ism"],
    name: L("Purchasing Managers' Index (PMI)", "Indice des directeurs d'achat (PMI)", "مؤشر مديري المشتريات (PMI)"),
    freq: L("Monthly (flash + final)", "Mensuel (flash + final)", "شهري (أولي + نهائي)"),
    simple: L("A quick survey asking company managers: is business getting better or worse? Above 50 means growing; below 50 means shrinking.", "Un sondage rapide auprès des dirigeants : les affaires vont-elles mieux ou moins bien ? Au-dessus de 50, expansion ; en dessous, contraction.", "استطلاع سريع لمديري الشركات: هل الأعمال تتحسن أم تسوء؟ فوق 50 توسع وتحت 50 انكماش."),
    detail: L("PMIs are diffusion indexes built from surveys on orders, output, employment and prices, separately for manufacturing and services. Flash estimates arrive earlier than final ones.", "Les PMI sont des indices de diffusion issus d'enquêtes sur commandes, production, emploi et prix, pour l'industrie et les services. Les estimations flash arrivent avant les finales.", "مؤشرات انتشار مبنية على استطلاعات الطلبيات والإنتاج والتوظيف والأسعار، للتصنيع والخدمات. تصدر التقديرات الأولية قبل النهائية."),
    why: L("Because they are timely, PMIs give an early read on growth before official data arrive.", "Étant rapides, les PMI donnent une lecture précoce de la croissance avant les données officielles.", "لأنها سريعة تعطي قراءة مبكرة للنمو قبل البيانات الرسمية."),
    reading: L("The 50 line matters, as does direction versus the previous month.", "Le seuil de 50 compte, de même que la direction par rapport au mois précédent.", "خط 50 مهم، وكذلك الاتجاه مقارنة بالشهر السابق."),
  },
  {
    id: "ppi", short: "PPI", importance: 1, markets: ["dxy", "xau-usd"], match: ["ppi", "producer price"],
    fred: { series: "PPIACO", unit: "index" },
    name: L("Producer Price Index (PPI)", "Indice des prix à la production (IPP)", "مؤشر أسعار المنتجين (PPI)"),
    freq: L("Monthly", "Mensuel", "شهري"),
    simple: L("It tracks the prices factories and producers get for their goods. If producers pay or charge more, consumers may feel it later.", "Il suit les prix que perçoivent les producteurs. Si les producteurs payent ou facturent plus, les consommateurs le ressentent ensuite.", "يتتبع الأسعار التي يحصل عليها المنتجون. إن زادت كلفتهم أو أسعارهم فقد يشعر المستهلك لاحقًا."),
    detail: L("PPI measures the average change in selling prices received by domestic producers. It is often seen as a hint for upcoming consumer inflation.", "L'IPP mesure la variation moyenne des prix de vente reçus par les producteurs nationaux. Il est vu comme un indice de l'inflation à venir.", "يقيس متوسط تغير أسعار البيع التي يتلقاها المنتجون المحليون، ويُعد تلميحًا للتضخم الاستهلاكي القادم."),
    why: L("It shows pipeline cost pressure that can pass into consumer prices.", "Il montre la pression sur les coûts qui peut se répercuter sur les consommateurs.", "يُظهر ضغط التكاليف الذي قد ينتقل إلى أسعار المستهلك."),
    reading: L("Look at the gap versus CPI: widening producer prices may squeeze margins or feed through.", "Observez l'écart avec l'IPC : des prix producteurs en hausse peuvent comprimer les marges ou se répercuter.", "راقب الفجوة مع مؤشر المستهلك: ارتفاع أسعار المنتجين قد يضغط الهوامش أو ينتقل للمستهلك."),
  },
  {
    id: "jobless_claims", short: "Claims", importance: 2, markets: ["dxy", "spx500"], match: ["jobless claims", "initial claims"],
    fred: { series: "ICSA", unit: "persons" },
    name: L("Initial Jobless Claims", "Inscriptions hebdomadaires au chômage", "طلبات إعانة البطالة الأولية"),
    freq: L("Weekly (Thursday)", "Hebdomadaire (jeudi)", "أسبوعي (الخميس)"),
    simple: L("Every week, it counts the people who newly asked for unemployment benefits. A rising number is an early sign that layoffs are increasing.", "Chaque semaine, il compte ceux qui demandent pour la première fois des allocations chômage. Une hausse est un signe précoce de licenciements.", "يحصي أسبوعيًا من طلب إعانة البطالة لأول مرة. ارتفاعه مؤشر مبكر على زيادة التسريح."),
    detail: L("A high-frequency labour indicator that is volatile week to week, so analysts use the four-week moving average.", "Indicateur de l'emploi à haute fréquence, volatil d'une semaine à l'autre ; on utilise la moyenne mobile sur quatre semaines.", "مؤشر عمل عالي التكرار ومتقلب أسبوعيًا، لذا يستخدم المحللون المتوسط المتحرك لأربعة أسابيع."),
    why: L("It is the most timely read on the labour market between monthly jobs reports.", "C'est la lecture la plus rapide du marché du travail entre deux rapports mensuels.", "هو أسرع قراءة لسوق العمل بين تقارير الوظائف الشهرية."),
    reading: L("Single weeks mislead; look for sustained trends.", "Une semaine isolée trompe ; cherchez des tendances durables.", "الأسبوع المنفرد مضلل؛ ابحث عن اتجاهات مستمرة."),
  },
  {
    id: "crude_inventories", short: "EIA", importance: 2, markets: ["wti", "brent", "usd-cad"], match: ["crude oil inventories", "eia crude", "crude inventories"],
    name: L("EIA Crude Oil Inventories", "Stocks de pétrole brut (EIA)", "مخزونات النفط الخام (EIA)"),
    freq: L("Weekly (Wednesday)", "Hebdomadaire (mercredi)", "أسبوعي (الأربعاء)"),
    simple: L("Every week we learn whether the US stored more or less crude oil than before. Falling stocks hint that demand is using the oil up; rising stocks hint at too much supply.", "Chaque semaine, on apprend si les États-Unis ont stocké plus ou moins de brut. Des stocks en baisse suggèrent que la demande consomme le pétrole ; en hausse, trop d'offre.", "نعرف كل أسبوع هل خزّنت أمريكا نفطًا أكثر أم أقل. انخفاض المخزون يلمّح إلى أن الطلب يستهلكه، وارتفاعه يلمّح إلى فائض العرض."),
    detail: L("The US Energy Information Administration reports the weekly change in commercial crude stocks, plus refinery utilisation and fuel stocks.", "L'EIA publie la variation hebdomadaire des stocks commerciaux de brut, l'utilisation des raffineries et les stocks de carburants.", "تنشر إدارة معلومات الطاقة الأمريكية التغير الأسبوعي في مخزونات الخام التجارية ومعدل تشغيل المصافي ومخزونات الوقود."),
    why: L("It is a regular gauge of the supply and demand balance in the world's largest economy.", "C'est une jauge régulière de l'équilibre offre-demande de la première économie mondiale.", "مقياس منتظم لميزان العرض والطلب في أكبر اقتصاد في العالم."),
    reading: L("Compare to forecast: a larger-than-expected draw is usually read as tighter balance, a build as looser.", "Comparez à la prévision : un prélèvement plus important que prévu se lit comme un équilibre plus tendu, une hausse comme plus lâche.", "قارن بالتوقع: سحب أكبر من المتوقع يُقرأ كتوازن أضيق، وزيادة المخزون كتوازن أرخى."),
  },
];

export const getIndicator = (id: string) => INDICATORS.find((i) => i.id === id);
/** Best-effort mapping of a provider event title to a registry indicator. */
export function matchIndicator(title: string) {
  const s = title.toLowerCase();
  return INDICATORS.find((i) => i.match.some((m) => s.includes(m)));
}
