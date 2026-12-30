import { Link, useLocation, useNavigate } from 'react-router';
import { Button, Panel, PrototypeNote } from '@/components/ui';
import { BookingWizard } from '@/components/booking/BookingWizard';
import { useI18n } from '@/context/LanguageContext';
import type { MessageKey } from '@/i18n/locales/en';
import { LoginForm } from '@/modules/auth/LoginForm';
import { RegisterForm } from '@/modules/auth/RegisterForm';
import { useReturnTo } from '@/routes/RequireRole';
import { TowTruck } from '@/components/brand/HeroScene';
import { Coverage, EmergencyBand, Heading, Section, ServiceList, Steps } from './sections';

export function ServicesPage() {
  const { t } = useI18n();
  return <><Section><Heading as="h1" title={t('servicesPage.title')} text={t('servicesPage.text')} /><ServiceList detailed /></Section><EmergencyBand /></>;
}

const faqKeys: ReadonlyArray<readonly [MessageKey, MessageKey]> = [
  ['howPage.faq1.q', 'howPage.faq1.a'],
  ['howPage.faq2.q', 'howPage.faq2.a'],
  ['howPage.faq3.q', 'howPage.faq3.a'],
  ['howPage.faq4.q', 'howPage.faq4.a'],
];

export function HowItWorksPage() {
  const { t } = useI18n();
  return (
    <>
      <Section className="bg-white"><Heading as="h1" title={t('howPage.title')} text={t('howPage.text')} /><Steps /></Section>
      <Section><Heading title={t('howPage.faqsTitle')} /><div className="max-w-3xl divide-y divide-line border-y border-line">{faqKeys.map(([q, a]) => <details key={q} className="group py-4"><summary className="text-lg font-semibold">{t(q)}</summary><p className="mt-2 max-w-[65ch] text-muted">{t(a)}</p></details>)}</div></Section>
      <EmergencyBand />
    </>
  );
}

export function ServiceAreasPage() {
  const { t } = useI18n();
  return <><section className="on-dark bg-navy px-4 py-16 text-white lg:px-6 lg:py-20"><div className="mx-auto max-w-[1104px]"><h1 className="text-3xl font-extrabold tracking-[-0.03em] lg:text-[42px]">{t('areasPage.title')}</h1><p className="mt-3 mb-10 max-w-2xl text-lg text-white/75">{t('areasPage.text')}</p><Coverage /></div></section><EmergencyBand /></>;
}

export const BookPage = () => {
  const navigate = useNavigate();
  return <div className="px-4 py-10 lg:py-14"><Panel className="mx-auto max-w-2xl p-5 sm:p-8"><BookingWizard onBooked={(b) => navigate(`/account/bookings/${b.id}/confirmed`, { replace: true })} /></Panel></div>;
};

function AuthPage({ title, text, children, alt }: { title: string; text: string; children: React.ReactNode; alt: React.ReactNode }) {
  return (
    <div className="grid lg:min-h-[calc(100dvh-108px)] lg:grid-cols-2">
      <div className="mx-auto w-full max-w-md px-4 py-12 lg:self-center"><h1 className="text-3xl font-extrabold tracking-[-0.03em]">{title}</h1><p className="mt-2 mb-7 text-muted">{text}</p>{children}<p className="mt-6 text-[15px]">{alt}</p></div>
      <div className="hidden items-end overflow-hidden bg-blue lg:flex" aria-hidden><svg viewBox="-60 -60 640 260" className="w-full"><rect x="-60" y="170" width="640" height="30" fill="#0a1220" /><TowTruck /></svg></div>
    </div>
  );
}
const linkCls = 'font-semibold text-blue underline underline-offset-4';

export function LoginPage() {
  const navigate = useNavigate(); const to = useReturnTo('/account'); const { state } = useLocation();
  const { t } = useI18n();
  return <AuthPage title={t('auth.loginTitle')} text={to.startsWith('/book') ? t('auth.loginTextBook') : t('auth.loginTextDefault')} alt={<>{t('auth.newHere')} <Link className={linkCls} to="/register" state={state}>{t('auth.createAccountLink')}</Link></>}><LoginForm role="customer" onSuccess={() => navigate(to, { replace: true })} /></AuthPage>;
}
export function RegisterPage() {
  const navigate = useNavigate(); const to = useReturnTo('/account'); const { state } = useLocation();
  const { t } = useI18n();
  return <AuthPage title={t('auth.registerTitle')} text={t('auth.registerText')} alt={<>{t('auth.alreadyRegistered')} <Link className={linkCls} to="/login" state={state}>{t('auth.loginLink')}</Link></>}><RegisterForm onSuccess={() => navigate(to, { replace: true })} /></AuthPage>;
}

function Legal({ title, sections }: { title: string; sections: ReadonlyArray<readonly [MessageKey, MessageKey]> }) {
  const { t } = useI18n();
  return (
    <Section><div className="max-w-[70ch]"><h1 className="text-3xl font-extrabold tracking-[-0.03em] lg:text-[42px]">{title}</h1><PrototypeNote className="mt-5">{t('legal.draftNote')}</PrototypeNote>
      {sections.map(([h, p]) => <section key={h} className="mt-8"><h2 className="text-xl">{t(h)}</h2><p className="mt-2 leading-relaxed text-muted">{t(p)}</p></section>)}</div></Section>
  );
}

const privacySections: ReadonlyArray<readonly [MessageKey, MessageKey]> = [
  ['privacy.s1.h', 'privacy.s1.p'],
  ['privacy.s2.h', 'privacy.s2.p'],
  ['privacy.s3.h', 'privacy.s3.p'],
  ['privacy.s4.h', 'privacy.s4.p'],
  ['privacy.s5.h', 'privacy.s5.p'],
];

const termsSections: ReadonlyArray<readonly [MessageKey, MessageKey]> = [
  ['terms.s1.h', 'terms.s1.p'],
  ['terms.s2.h', 'terms.s2.p'],
  ['terms.s3.h', 'terms.s3.p'],
  ['terms.s4.h', 'terms.s4.p'],
  ['terms.s5.h', 'terms.s5.p'],
];

export function PrivacyPage() { const { t } = useI18n(); return <Legal title={t('privacy.title')} sections={privacySections} />; }
export function TermsPage() { const { t } = useI18n(); return <Legal title={t('terms.title')} sections={termsSections} />; }

export function NotFoundPage() {
  const { t } = useI18n();
  return <div className="mx-auto max-w-xl px-4 py-24"><h1 className="text-4xl font-extrabold tracking-[-0.03em]">{t('notFound.title')}</h1><p className="mt-3 mb-6 text-lg text-muted">{t('notFound.text')}</p><Button to="/" size="lg">{t('notFound.cta')}</Button></div>;
}
