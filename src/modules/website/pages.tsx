import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import fleetHub from '@/assets/images/fleet-hub.jpg';
import mechanicNight from '@/assets/images/mechanic-night.jpg';
import tyreRescue from '@/assets/images/tyre-rescue.jpg';
import { Button, Panel, ParallaxImage, PrototypeNote, Reveal, ScrollScale } from '@/components/ui';
import { BookingWizard } from '@/components/booking/BookingWizard';
import { useI18n } from '@/context/LanguageContext';
import { useCatalog } from '@/hooks/data';
import type { MessageKey } from '@/i18n/locales/en';
import { LoginForm } from '@/modules/auth/LoginForm';
import { RegisterForm } from '@/modules/auth/RegisterForm';
import { useReturnTo } from '@/routes/RequireRole';
import { TowTruck } from '@/components/brand/HeroScene';
import type { ServiceCategory } from '@/types';
import { LiveFleetReadiness, PriceEstimator } from './LiveTelemetry';
import { Coverage, EmergencyBand, Heading, Section, ServiceList, Steps } from './sections';

export function ServicesPage() {
  const { data: catalog } = useCatalog();
  const { t, categoryLabel } = useI18n();
  const [category, setCategory] = useState<ServiceCategory | 'all'>('all');

  const categories = Array.from(
    new Set((catalog ?? []).filter((s) => s.enabled).map((s) => s.category)),
  );

  return (
    <>
      <section className="on-dark relative flex min-h-[240px] items-end overflow-hidden bg-navy text-white sm:min-h-[300px] lg:min-h-[360px]">
        <div className="absolute inset-0">
          <ParallaxImage
            src={mechanicNight}
            alt={t('home.mechPhotoAlt')}
            className="h-full w-full"
            imgClassName="opacity-60"
            overlay="bg-gradient-to-t from-navy via-navy/65 to-navy/25"
          />
        </div>
        <div className="relative z-10 mx-auto w-full max-w-[1104px] px-4 py-12 sm:py-14 lg:px-6 lg:py-20">
          <Reveal>
            <p className="text-xs font-medium text-yellow sm:text-sm">{t('servicesPage.eyebrow')}</p>
            <h1 className="mt-2 max-w-2xl text-3xl leading-[1.08] font-semibold tracking-[-0.03em] sm:mt-2.5 sm:text-4xl lg:text-[52px]">
              {t('servicesPage.title')}
            </h1>
            <p className="mt-3 max-w-2xl text-base text-white/80 sm:mt-4 sm:text-lg">{t('servicesPage.text')}</p>
          </Reveal>
        </div>
      </section>

      <Section>
        <div className="mb-8 flex flex-wrap gap-2 sm:mb-9" role="group" aria-label={t('servicesPage.title')}>
          <button
            type="button"
            aria-pressed={category === 'all'}
            onClick={() => setCategory('all')}
            className={`min-h-10 rounded-full border px-4 text-sm font-medium transition-colors ${
              category === 'all'
                ? 'border-navy bg-navy text-white'
                : 'border-line bg-white text-navy/80 hover:border-navy/35 hover:text-navy'
            }`}
          >
            {t('servicesPage.allCat')}
          </button>
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
              className={`min-h-10 rounded-full border px-4 text-sm font-medium transition-colors ${
                category === c
                  ? 'border-navy bg-navy text-white'
                  : 'border-line bg-white text-navy/80 hover:border-navy/35 hover:text-navy'
              }`}
            >
              {categoryLabel(c)}
            </button>
          ))}
        </div>
        <ServiceList detailed category={category} />
      </Section>

      <Section className="bg-white">
        <Heading title={t('servicesPage.estimatorTitle')} text={t('servicesPage.estimatorText')} />
        <Reveal delay={80}>
          <PriceEstimator />
        </Reveal>
      </Section>

      <Section>
        <div className="grid items-center gap-8 sm:gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
          <ScrollScale>
            <ParallaxImage
              src={tyreRescue}
              alt={t('home.tyrePhotoAlt')}
              className="h-[240px] rounded-2xl shadow-pop sm:h-[320px] sm:rounded-3xl lg:h-[400px]"
              overlay="bg-gradient-to-t from-navy/50 via-transparent to-transparent"
            />
          </ScrollScale>
          <Reveal variant="end">
            <div>
              <span className="inline-flex size-11 items-center justify-center rounded-full border border-line bg-white text-navy">
                <ShieldCheck size={20} aria-hidden />
              </span>
              <h2 className="mt-5 text-2xl leading-tight font-semibold tracking-[-0.025em] text-navy sm:text-3xl lg:text-4xl">
                {t('servicesPage.guaranteeTitle')}
              </h2>
              <p className="mt-3.5 text-base leading-relaxed text-muted sm:text-lg">{t('servicesPage.guaranteeText')}</p>
              <Button to="/book" variant="accent" size="lg" className="mt-7 w-full justify-center rounded-full px-7 sm:w-auto">
                <span>{t('nav.bookNow')}</span>
                <ArrowRight size={17} className="rtl:rotate-180" aria-hidden />
              </Button>
            </div>
          </Reveal>
        </div>
      </Section>

      <EmergencyBand />
    </>
  );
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
      <section className="on-dark relative flex min-h-[240px] items-end overflow-hidden bg-navy text-white sm:min-h-[300px] lg:min-h-[360px]">
        <div className="absolute inset-0">
          <ParallaxImage
            src={tyreRescue}
            alt={t('home.tyrePhotoAlt')}
            className="h-full w-full"
            imgClassName="opacity-60"
            overlay="bg-gradient-to-t from-navy via-navy/65 to-navy/25"
          />
        </div>
        <div className="relative z-10 mx-auto w-full max-w-[1104px] px-4 py-12 sm:py-14 lg:px-6 lg:py-20">
          <Reveal>
            <p className="text-xs font-medium text-yellow sm:text-sm">{t('howPage.eyebrow')}</p>
            <h1 className="mt-2 max-w-2xl text-3xl leading-[1.08] font-semibold tracking-[-0.03em] sm:mt-2.5 sm:text-4xl lg:text-[52px]">
              {t('howPage.title')}
            </h1>
            <p className="mt-3 max-w-2xl text-base text-white/80 sm:mt-4 sm:text-lg">{t('howPage.text')}</p>
          </Reveal>
        </div>
      </section>

      <Section className="bg-white">
        <Heading title={t('home.stepsTitle')} />
        <Steps />
      </Section>

      <Section id="coverage" className="on-dark bg-navy text-white">
        <Reveal>
          <div className="mb-10 max-w-2xl sm:mb-12">
            <h2 className="text-2xl font-semibold tracking-[-0.025em] sm:text-3xl lg:text-[42px]">{t('home.coverageTitle')}</h2>
            <p className="mt-3 text-base text-white/75 sm:mt-3.5 sm:text-lg">{t('home.coverageText')}</p>
          </div>
        </Reveal>
        <Coverage />
      </Section>

      <Section>
        <Heading title={t('howPage.liveFleetTitle')} text={t('howPage.liveFleetText')} />
        <LiveFleetReadiness />

        <div className="mt-12 grid items-center gap-8 sm:mt-16 sm:gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <ScrollScale>
            <ParallaxImage
              src={fleetHub}
              alt={t('home.fleetPhotoAlt')}
              className="h-[240px] rounded-2xl shadow-pop sm:h-[320px] sm:rounded-3xl lg:h-[400px]"
              overlay="bg-gradient-to-t from-navy/50 via-transparent to-transparent"
            />
          </ScrollScale>
          <Reveal variant="end">
            <div>
              <h2 className="text-2xl leading-tight font-semibold tracking-[-0.025em] text-navy sm:text-3xl lg:text-4xl">
                {t('howPage.depotTitle')}
              </h2>
              <p className="mt-3.5 text-base leading-relaxed text-muted sm:text-lg">{t('howPage.depotText')}</p>
              <Button to="/contact" variant="outline" size="lg" className="mt-7 w-full justify-center rounded-full px-7 sm:w-auto">
                {t('nav.contact')}
              </Button>
            </div>
          </Reveal>
        </div>
      </Section>

      <Section className="bg-white">
        <Heading title={t('howPage.faqsTitle')} />
        <div className="max-w-3xl divide-y divide-line border-y border-line">
          {faqKeys.map(([q, a], idx) => (
            <Reveal key={q} delay={idx * 65}>
              <details className="group py-4 sm:py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-semibold text-navy sm:text-lg [&::-webkit-details-marker]:hidden">
                  <span>{t(q)}</span>
                  <span aria-hidden className="shrink-0 font-mono text-lg text-muted transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 max-w-[65ch] text-[15px] leading-relaxed text-muted">{t(a)}</p>
              </details>
            </Reveal>
          ))}
        </div>
      </Section>

      <EmergencyBand />
    </>
  );
}

export function ServiceAreasPage() {
  const { t } = useI18n();
  return (
    <>
      <section className="on-dark bg-navy px-4 py-14 text-white sm:py-16 lg:px-6 lg:py-22">
        <div className="mx-auto max-w-[1104px]">
          <Reveal>
            <h1 className="text-3xl font-semibold tracking-[-0.025em] lg:text-[44px]">{t('areasPage.title')}</h1>
            <p className="mt-3.5 mb-8 max-w-2xl text-base text-white/75 sm:mb-10 sm:text-lg">{t('areasPage.text')}</p>
          </Reveal>
          <Coverage />
        </div>
      </section>
      <Section>
        <Heading title={t('howPage.liveFleetTitle')} text={t('howPage.liveFleetText')} />
        <LiveFleetReadiness />
      </Section>
      <EmergencyBand />
    </>
  );
}

export const BookPage = () => {
  const navigate = useNavigate();
  return (
    <div className="px-4 py-8 sm:py-10 lg:py-14">
      <Panel className="mx-auto max-w-2xl rounded-2xl p-4 sm:p-8">
        <BookingWizard onBooked={(b) => navigate(`/account/bookings/${b.id}/confirmed`, { replace: true })} />
      </Panel>
    </div>
  );
};

function AuthPage({ title, text, children, alt }: { title: string; text: string; children: React.ReactNode; alt: React.ReactNode }) {
  return (
    <div className="grid lg:min-h-[calc(100dvh-74px)] lg:grid-cols-2">
      <div className="mx-auto w-full max-w-md px-4 py-12 lg:self-center">
        <h1 className="text-3xl font-semibold tracking-[-0.025em]">{title}</h1>
        <p className="mt-2 mb-7 text-muted">{text}</p>
        {children}
        <p className="mt-6 text-[15px]">{alt}</p>
      </div>
      <div className="hidden items-end overflow-hidden bg-navy lg:flex" aria-hidden>
        <svg viewBox="-60 -60 640 260" className="w-full">
          <rect x="-60" y="170" width="640" height="30" fill="#06090f" />
          <TowTruck />
        </svg>
      </div>
    </div>
  );
}
const linkCls = 'font-semibold text-navy underline decoration-yellow-dark underline-offset-4';

export function LoginPage() {
  const navigate = useNavigate();
  const to = useReturnTo('/account');
  const { state } = useLocation();
  const { t } = useI18n();
  return (
    <AuthPage
      title={t('auth.loginTitle')}
      text={to.startsWith('/book') ? t('auth.loginTextBook') : t('auth.loginTextDefault')}
      alt={<>{t('auth.newHere')} <Link className={linkCls} to="/register" state={state}>{t('auth.createAccountLink')}</Link></>}
    >
      <LoginForm role="customer" onSuccess={() => navigate(to, { replace: true })} />
    </AuthPage>
  );
}

export function RegisterPage() {
  const navigate = useNavigate();
  const to = useReturnTo('/account');
  const { state } = useLocation();
  const { t } = useI18n();
  return (
    <AuthPage
      title={t('auth.registerTitle')}
      text={t('auth.registerText')}
      alt={<>{t('auth.alreadyRegistered')} <Link className={linkCls} to="/login" state={state}>{t('auth.loginLink')}</Link></>}
    >
      <RegisterForm onSuccess={() => navigate(to, { replace: true })} />
    </AuthPage>
  );
}

function Legal({ title, sections }: { title: string; sections: ReadonlyArray<readonly [MessageKey, MessageKey]> }) {
  const { t } = useI18n();
  return (
    <Section>
      <div className="max-w-[70ch]">
        <h1 className="text-3xl font-semibold tracking-[-0.025em] lg:text-[42px]">{title}</h1>
        <PrototypeNote className="mt-5">{t('legal.draftNote')}</PrototypeNote>
        {sections.map(([h, p]) => (
          <section key={h} className="mt-8">
            <h2 className="text-xl font-semibold">{t(h)}</h2>
            <p className="mt-2 leading-relaxed text-muted">{t(p)}</p>
          </section>
        ))}
      </div>
    </Section>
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
  return (
    <div className="mx-auto max-w-xl px-4 py-24">
      <h1 className="text-4xl font-semibold tracking-[-0.025em]">{t('notFound.title')}</h1>
      <p className="mt-3 mb-6 text-lg text-muted">{t('notFound.text')}</p>
      <Button to="/" size="lg" className="rounded-full px-7">{t('notFound.cta')}</Button>
    </div>
  );
}
