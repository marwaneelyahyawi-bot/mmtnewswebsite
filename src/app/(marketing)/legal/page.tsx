import type { Metadata } from "next";
import { DISCLAIMER, SITE } from "@/config/site";
import { L } from "@/i18n";
import { getT } from "@/i18n/server";

export const metadata: Metadata = { title: "Legal & disclaimer" };

const SECTIONS = [
  { id: "disclaimer", h: L("Educational disclaimer and risk warning", "Avertissement éducatif et risques", "تنبيه تعليمي وتحذير من المخاطر"), p: [
    DISCLAIMER,
    L("Leveraged products such as forex and CFDs carry a high risk of rapid loss. Only use money you can afford to lose and seek independent advice if you are unsure. Nothing on this platform is a personal recommendation.", "Les produits à effet de levier comme le forex et les CFD comportent un risque élevé de perte rapide. N'utilisez que de l'argent que vous pouvez perdre et demandez un avis indépendant en cas de doute. Rien sur cette plateforme n'est une recommandation personnelle.", "المنتجات ذات الرافعة المالية كالفوركس وعقود الفروقات تنطوي على خطر خسارة سريعة مرتفع. استخدم فقط مالًا تتحمل خسارته واطلب استشارة مستقلة إن لم تكن متأكدًا. لا شيء في هذه المنصة توصية شخصية."),
  ] },
  { id: "terms", h: L("Terms of use", "Conditions d'utilisation", "شروط الاستخدام"), p: [
    L("By creating an account you agree to use MMT Fundamentals for personal, educational purposes. You may not resell, scrape or redistribute its content, or share your account or API keys.", "En créant un compte, vous acceptez d'utiliser MMT Fundamentals à des fins personnelles et éducatives. Vous ne pouvez pas revendre, extraire ou redistribuer son contenu, ni partager votre compte ou vos clés API.", "بإنشاء حساب فإنك توافق على استخدام MMT Fundamentals لأغراض شخصية وتعليمية. لا يجوز إعادة بيع محتواه أو استخراجه أو توزيعه، ولا مشاركة حسابك أو مفاتيح API."),
    L("Subscriptions renew monthly until cancelled. You can cancel from your billing page and keep access until the end of the paid period. Content and features may evolve over time.", "Les abonnements se renouvellent chaque mois jusqu'à annulation. Vous pouvez annuler depuis votre page de facturation et conserver l'accès jusqu'à la fin de la période payée. Contenus et fonctionnalités peuvent évoluer.", "تتجدد الاشتراكات شهريًا حتى الإلغاء. يمكنك الإلغاء من صفحة الفوترة والاحتفاظ بالوصول حتى نهاية الفترة المدفوعة. قد تتطور المحتويات والميزات مع الوقت."),
  ] },
  { id: "privacy", h: L("Privacy", "Confidentialité", "الخصوصية"), p: [
    L("We collect only what the service needs: your name, e-mail, password (stored as a salted hash, never in clear), preferences and, if you use the assistant, your questions and its answers so you can see your history. We do not sell personal data.", "Nous ne collectons que le nécessaire : votre nom, e-mail, mot de passe (stocké sous forme de hachage salé, jamais en clair), préférences et, si vous utilisez l'assistant, vos questions et ses réponses pour afficher votre historique. Nous ne vendons pas de données personnelles.", "نجمع فقط ما تحتاجه الخدمة: اسمك وبريدك وكلمة مرورك (مخزنة كتجزئة مملّحة لا كنص صريح) وتفضيلاتك، وإن استخدمت المساعد فأسئلتك وإجاباته لعرض سجلك. لا نبيع البيانات الشخصية."),
    L("Payments are handled by our merchant of record; we never see or store card numbers. AI requests are processed by our AI provider without your name or e-mail. You can export or delete your account and data at any time from your profile or by contacting us. We follow Moroccan Law 09-08 and GDPR principles.", "Les paiements sont traités par notre marchand officiel ; nous ne voyons ni ne stockons jamais les numéros de carte. Les requêtes IA sont traitées par notre fournisseur sans votre nom ni e-mail. Vous pouvez supprimer votre compte et vos données à tout moment depuis votre profil ou en nous contactant. Nous suivons la loi marocaine 09-08 et les principes du RGPD.", "تتم معالجة المدفوعات عبر التاجر الرسمي ولا نرى أو نخزّن أرقام البطاقات. تُعالج طلبات الذكاء الاصطناعي لدى مزوّدنا دون اسمك أو بريدك. يمكنك حذف حسابك وبياناتك في أي وقت من ملفك الشخصي أو بالتواصل معنا. نلتزم بالقانون المغربي 09-08 ومبادئ اللائحة الأوروبية GDPR."),
  ] },
  { id: "cookies", h: L("Cookies", "Cookies", "ملفات الارتباط"), p: [
    L("We use only essential cookies: your sign-in session, and your language and theme preferences. There is no advertising tracking.", "Nous n'utilisons que des cookies essentiels : votre session de connexion et vos préférences de langue et de thème. Aucun suivi publicitaire.", "نستخدم ملفات ارتباط أساسية فقط: جلسة تسجيل الدخول وتفضيلات اللغة والمظهر. لا يوجد تتبع إعلاني."),
  ] },
];

export default async function Legal() {
  const { t } = await getT();
  return (
    <div className="mx-auto grid max-w-[1000px] gap-10 px-4 py-16 sm:px-8 md:grid-cols-[200px_1fr]">
      <nav className="md:sticky md:top-24 md:self-start" aria-label="Legal">
        <ul className="space-y-1 text-sm">{SECTIONS.map((s) => <li key={s.id}><a href={`#${s.id}`} className="block rounded-lg px-3 py-2 text-muted transition hover:bg-surface-2 hover:text-gold">{t(s.h)}</a></li>)}</ul>
      </nav>
      <div>
        <h1 className="font-display text-5xl font-semibold">{t(L("Legal & disclaimer", "Mentions légales et avertissement", "القانونية والتنبيه"))}</h1>
        <div className="mt-10 space-y-12">
          {SECTIONS.map((s) => (
            <section key={s.id} id={s.id} className="scroll-mt-24">
              <h2 className="mb-4 font-display text-2xl font-semibold text-gold">{t(s.h)}</h2>
              <div className="space-y-4 leading-relaxed text-muted">{s.p.map((p, i) => <p key={i}>{t(p)}</p>)}</div>
            </section>
          ))}
          <p className="text-sm text-faint">{t(L("Questions? Write to", "Une question ? Écrivez à", "أسئلة؟ راسلنا على"))} <a className="text-gold underline" href={`mailto:${SITE.supportEmail}`}>{SITE.supportEmail}</a></p>
        </div>
      </div>
    </div>
  );
}
