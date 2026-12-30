import { Link } from 'react-router';
import { IndianRupee, MapPinned, Moon, UserCheck } from 'lucide-react';
import { Button } from '@/components/ui';
import { HeroScene } from '@/components/brand/HeroScene';
import { ServiceIcon } from '@/components/brand/ServiceIcon';
import { TrackingMap } from '@/components/maps/TrackingMap';
import { useI18n } from '@/context/LanguageContext';
import { useCatalog } from '@/hooks/data';
import type { MessageKey } from '@/i18n/locales/en';
import { ContactBlock } from './ContactPage';
import { Coverage, EmergencyBand, Heading, Section, ServiceList, Steps } from './sections';

function Hero() {
  const { data } = useCatalog();
  const { t, service } = useI18n();
  return (
    <section className="on-dark relative overflow-hidden bg-navy text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 pt-12 lg:grid-cols-[1.1fr_1fr] lg:gap-14 lg:px-6 lg:pt-20">
        <div>
          <h1 className="text-[42px] leading-[1.02] font-extrabold tracking-[-0.04em] lg:text-[68px]">{t('home.heroTitle')}</h1>
          <p className="mt-5 max-w-lg text-lg text-white/80 lg:text-xl">{t('home.heroSubtitle')}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button to="/book" variant="accent" size="lg">{t('home.heroEmergency')}</Button>
            <Button to="/how-it-works" variant="light" size="lg">{t('home.heroHowItWorks')}</Button>
          </div>
        </div>
        <div className="relative z-10 self-start rounded-2xl bg-white p-2 text-navy shadow-pop">
          <h2 className="px-3 pt-2.5 pb-2 text-lg">{t('home.whatsWrong')}</h2>
          <ul>
            {(data ?? []).filter((s) => s.enabled).slice(0, 7).map((raw) => {
              const s = service(raw);
              return <li key={s.id}><Link to={`/book?service=${s.id}`} className="flex min-h-11 items-center gap-3 rounded-lg px-3 font-medium hover:bg-blue-soft"><ServiceIcon category={s.category} className="text-blue" />{s.symptom}</Link></li>;
            })}
            {!data && <li className="h-77 animate-pulse rounded-lg bg-ground" />}
          </ul>
        </div>
      </div>
      <HeroScene className="mt-2 h-60 w-full lg:-mt-10 lg:h-[360px]" />
    </section>
  );
}

const reasons: ReadonlyArray<readonly [typeof IndianRupee, MessageKey, MessageKey]> = [
  [IndianRupee, 'home.reason1.title', 'home.reason1.text'],
  [UserCheck, 'home.reason2.title', 'home.reason2.text'],
  [Moon, 'home.reason3.title', 'home.reason3.text'],
  [MapPinned, 'home.reason4.title', 'home.reason4.text'],
];

const quotes: ReadonlyArray<readonly [MessageKey, MessageKey]> = [
  ['home.quote1.text', 'home.quote1.who'],
  ['home.quote2.text', 'home.quote2.who'],
  ['home.quote3.text', 'home.quote3.who'],
];

export function HomePage() {
  const { t } = useI18n();
  return (
    <>
      <Hero />
      <Section><Heading title={t('home.servicesTitle')} text={t('home.servicesText')} /><ServiceList /></Section>
      <Section className="bg-white"><Heading title={t('home.stepsTitle')} /><Steps /></Section>
      <Section>
        <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <div className="overflow-hidden rounded-2xl border border-line bg-white">
            <TrackingMap mapKey="AS-HOME-14" progress={0.55} technician="Imran" className="h-80" />
            <p className="flex items-baseline justify-between gap-4 px-5 py-4"><b className="text-xl">{t('home.arrivingIn', { min: 9 })}</b><span className="text-muted">{t('home.exampleBooking')}</span></p>
          </div>
          <div>
            <Heading title={t('home.whyTitle')} />
            <dl className="-mt-3 grid gap-x-8 gap-y-7 sm:grid-cols-2">
              {reasons.map(([Icon, titleKey, textKey]) => <div key={titleKey}><dt className="flex items-center gap-2.5 text-lg font-bold"><Icon size={21} className="shrink-0 text-blue" aria-hidden />{t(titleKey)}</dt><dd className="mt-1.5 text-muted">{t(textKey)}</dd></div>)}
            </dl>
          </div>
        </div>
      </Section>
      <Section className="on-dark bg-navy text-white"><div className="mb-10 max-w-2xl"><h2 className="text-3xl font-extrabold tracking-[-0.03em] lg:text-[42px]">{t('home.coverageTitle')}</h2><p className="mt-3 text-lg text-white/75">{t('home.coverageText')}</p></div><Coverage /></Section>
      <Section className="bg-white">
        <Heading title={t('home.quotesTitle')} text={t('home.quotesText')} />
        <div className="grid gap-10 lg:grid-cols-3">
          {quotes.map(([qKey, whoKey]) => <figure key={whoKey} className="border-t-4 border-yellow pt-5"><blockquote className="text-xl leading-snug font-medium tracking-tight">“{t(qKey)}”</blockquote><figcaption className="mt-4 text-[15px] text-muted">{t(whoKey)}</figcaption></figure>)}
        </div>
      </Section>
      <Section><Heading title={t('home.talkTitle')} text={t('home.talkText')} /><ContactBlock /></Section>
      <EmergencyBand />
    </>
  );
}
