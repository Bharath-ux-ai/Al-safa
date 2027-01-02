import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, ChevronRight, IndianRupee, MapPinned, Moon, UserCheck } from 'lucide-react';
import heroTow from '@/assets/images/hero-tow.jpg';
import mechanicNight from '@/assets/images/mechanic-night.jpg';
import tyreRescue from '@/assets/images/tyre-rescue.jpg';
import { Button, CountUp, ParallaxImage, Reveal, ScrollScale, ScrollTrack } from '@/components/ui';
import { ServiceIcon } from '@/components/brand/ServiceIcon';
import { AREAS } from '@/data/areas';
import { useI18n } from '@/context/LanguageContext';
import { useCatalog, useTechnicians } from '@/hooks/data';
import { useScrollProgress } from '@/hooks/useScrollReveal';
import type { MessageKey } from '@/i18n/locales/en';
import { LiveDispatchShowcase } from './LiveTelemetry';
import { EmergencyBand, Heading, Section } from './sections';

function CorridorMarquee() {
  const { areaName } = useI18n();
  const names = AREAS.map((a) => areaName(a.id));
  const items = [...names, ...names];
  return (
    <div dir="ltr" className="marquee-track relative overflow-hidden border-t border-white/10 bg-navy/90 py-3 backdrop-blur-md sm:py-3.5">
      <div className="animate-marquee flex w-max items-center gap-6 px-4 sm:gap-8">
        {items.map((label, idx) => (
          <span key={idx} className="inline-flex items-center gap-6 whitespace-nowrap font-mono text-[11px] tracking-wide text-white/65 sm:gap-8 sm:text-xs">
            <span dir="auto">{label}</span>
            <span aria-hidden className="size-1 rounded-full bg-yellow/60" />
          </span>
        ))}
      </div>
    </div>
  );
}

function Hero() {
  const { data } = useCatalog();
  const { data: techs } = useTechnicians();
  const { t, service } = useI18n();
  const { ref, progress } = useScrollProgress<HTMLElement>(0);
  const activeVans = techs ? techs.filter((tc) => tc.available).length : 6;
  const enabled = (data ?? []).filter((s) => s.enabled).slice(0, 7);
  // Hero starts near top of page (progress ~0.48 -> 1 as scrolled off screen).
  const scrollOut = Math.max(0, (progress - 0.5) * 2);
  const bgShift = scrollOut * 110;
  const bgScale = 1.04 + scrollOut * 0.14;
  const fgShift = scrollOut * -42;
  const fgOpacity = Math.max(0.25, 1 - scrollOut * 0.75);

  return (
    <section ref={ref} className="on-dark relative flex min-h-[540px] flex-col justify-between overflow-hidden bg-navy text-white sm:min-h-[calc(100dvh-74px)]">
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <img
          src={heroTow}
          alt=""
          style={{ transform: `translate3d(0, ${bgShift.toFixed(1)}px, 0) scale(${bgScale.toFixed(4)})` }}
          className="h-full w-full object-cover opacity-75 will-change-transform"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-navy/95 via-navy/55 to-navy/20 rtl:bg-gradient-to-l" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/15 to-navy/35" />
      </div>

      <div
        style={{
          opacity: fgOpacity,
          transform: `translate3d(0, ${fgShift.toFixed(1)}px, 0)`,
        }}
        className="relative z-10 mx-auto grid w-full max-w-6xl flex-1 items-end gap-8 px-4 py-10 will-change-transform sm:gap-10 sm:py-14 lg:grid-cols-[1.2fr_0.8fr] lg:items-center lg:gap-14 lg:px-6 lg:py-20"
      >
        <Reveal variant="start" className="min-w-0">
          <div>
            <div className="inline-flex max-w-full flex-wrap items-center gap-2 rounded-full border border-white/15 bg-navy/70 px-3.5 py-1.5 text-[11px] font-medium text-white/90 backdrop-blur-md sm:gap-2.5 sm:px-4 sm:text-xs">
              <span className="size-1.5 shrink-0 rounded-full bg-emerald-400" aria-hidden />
              <span>{t('liveWeb.badge')}</span>
              <span className="text-white/30">·</span>
              <span className="tnum font-mono text-yellow">{t('liveWeb.vansOnline', { count: activeVans })}</span>
              <span className="hidden text-white/30 sm:inline">·</span>
              <span className="tnum hidden font-mono text-white/80 sm:inline">{t('liveWeb.avgEta', { min: 14 })}</span>
            </div>

            <h1 className="mt-5 text-[34px] leading-[1.06] font-semibold tracking-[-0.03em] sm:mt-7 sm:text-[48px] lg:text-[68px]">
              {t('home.heroTitle')}
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-white/80 sm:mt-6 sm:text-lg lg:text-[20px]">
              {t('home.heroSubtitle')}
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:mt-10 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
              <Button to="/book" variant="accent" size="lg" className="w-full justify-center rounded-full px-7 shadow-pop sm:w-auto sm:px-8">
                <span>{t('home.heroEmergency')}</span>
                <ArrowRight size={17} className="rtl:rotate-180" aria-hidden />
              </Button>
              <Button to="/how-it-works" variant="light" size="lg" className="w-full justify-center rounded-full px-7 sm:w-auto">
                {t('home.heroHowItWorks')}
              </Button>
            </div>
          </div>
        </Reveal>

        <Reveal variant="end" delay={140} className="w-full min-w-0 self-end lg:self-center">
          <div className="rounded-2xl border border-white/15 bg-navy/80 p-4 shadow-2xl backdrop-blur-2xl sm:rounded-3xl sm:p-5">
            <div className="flex items-center justify-between border-b border-white/10 px-1.5 pb-3 sm:px-2">
              <h2 className="text-sm font-semibold text-white">{t('home.whatsWrong')}</h2>
              <Link to="/services" className="inline-flex items-center gap-1 font-mono text-xs font-medium text-yellow transition-colors hover:text-white">
                <span>{t('servicesPage.allCat')}</span>
                <ArrowRight size={12} className="rtl:rotate-180" aria-hidden />
              </Link>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {enabled.map((raw) => {
                const s = service(raw);
                return (
                  <Link
                    key={s.id}
                    to={`/book?service=${s.id}`}
                    className="group inline-flex min-h-10 max-w-full items-center gap-2 rounded-full border border-white/12 bg-white/[0.05] px-3 py-2 text-start text-xs font-medium text-white/90 transition-colors hover:border-yellow/45 hover:bg-yellow/15 hover:text-white sm:px-3.5 sm:text-[13px]"
                  >
                    <ServiceIcon category={s.category} size={15} className="shrink-0 text-yellow" />
                    <span className="leading-snug">{s.symptom}</span>
                  </Link>
                );
              })}
              {!data && Array.from({ length: 6 }, (_, i) => (
                <div key={i} className="h-10 w-32 animate-pulse rounded-full bg-white/5 sm:w-36" />
              ))}
            </div>
          </div>
        </Reveal>
      </div>

      <CorridorMarquee />
    </section>
  );
}

function TelemetryStrip() {
  const { data: techs } = useTechnicians();
  const { t } = useI18n();
  const activeVans = techs ? techs.filter((tc) => tc.available).length : 6;

  return (
    <section className="border-b border-line bg-white px-4 lg:px-6">
      <div className="mx-auto grid max-w-[1104px] grid-cols-2 gap-x-4 gap-y-6 py-7 sm:grid-cols-4 sm:gap-0 sm:divide-x sm:divide-line sm:py-0 rtl:sm:divide-x-reverse">
        <Reveal delay={0} className="sm:py-8 sm:pe-5 lg:py-9 lg:pe-6">
          <p className="tnum text-2xl font-semibold tracking-[-0.03em] text-navy sm:text-3xl lg:text-[40px]">
            <CountUp end={14} suffix={` ${t('liveWeb.stat.minUnit')}`} />
          </p>
          <p className="mt-1 text-xs text-muted sm:mt-1.5 sm:text-sm">{t('liveWeb.stat.avgResponse')}</p>
        </Reveal>
        <Reveal delay={70} className="sm:px-5 sm:py-8 lg:px-6 lg:py-9">
          <p className="tnum text-2xl font-semibold tracking-[-0.03em] text-navy sm:text-3xl lg:text-[40px]">
            <CountUp end={activeVans} />
          </p>
          <p className="mt-1 text-xs text-muted sm:mt-1.5 sm:text-sm">{t('liveWeb.stat.activeVans')}</p>
        </Reveal>
        <Reveal delay={140} className="sm:px-5 sm:py-8 lg:px-6 lg:py-9">
          <p className="tnum text-2xl font-semibold tracking-[-0.03em] text-navy sm:text-3xl lg:text-[40px]">
            <CountUp end={17} suffix="+" />
          </p>
          <p className="mt-1 text-xs text-muted sm:mt-1.5 sm:text-sm">{t('liveWeb.stat.zonesCovered')}</p>
        </Reveal>
        <Reveal delay={210} className="sm:ps-5 sm:py-8 lg:ps-6 lg:py-9">
          <p className="tnum text-2xl font-semibold tracking-[-0.03em] text-navy sm:text-3xl lg:text-[40px]">
            <CountUp end={94} suffix="%" />
          </p>
          <p className="mt-1 text-xs text-muted sm:mt-1.5 sm:text-sm">{t('liveWeb.stat.roadsideFix')}</p>
        </Reveal>
      </div>
    </section>
  );
}

const scenarios: ReadonlyArray<{
  serviceId: string;
  img: string;
  altKey: MessageKey;
  titleKey: MessageKey;
  textKey: MessageKey;
  fallbackPrice: number;
}> = [
  {
    serviceId: 'svc-towing',
    img: heroTow,
    altKey: 'home.heroPhotoAlt',
    titleKey: 'home.card1.title',
    textKey: 'home.card1.text',
    fallbackPrice: 1499,
  },
  {
    serviceId: 'svc-battery',
    img: mechanicNight,
    altKey: 'home.mechPhotoAlt',
    titleKey: 'home.card2.title',
    textKey: 'home.card2.text',
    fallbackPrice: 699,
  },
  {
    serviceId: 'svc-tyre',
    img: tyreRescue,
    altKey: 'home.tyrePhotoAlt',
    titleKey: 'home.card3.title',
    textKey: 'home.card3.text',
    fallbackPrice: 499,
  },
];

/** Interactive editorial stage where each capability switches the full-bleed rescue frame cleanly. */
function InteractiveCapabilityStage() {
  const { data: catalog } = useCatalog();
  const { t, money } = useI18n();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  const priceById = new Map((catalog ?? []).map((s) => [s.id, s.basePrice]));

  useEffect(() => {
    if (paused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % scenarios.length);
    }, 5200);
    return () => clearInterval(timer);
  }, [paused]);

  const current = scenarios[active]!;
  const currentPrice = priceById.get(current.serviceId) ?? current.fallbackPrice;

  return (
    <Section className="bg-white">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end sm:gap-6">
        <Heading title={t('home.featuredTitle')} text={t('home.featuredText')} />
        <Button to="/services" variant="outline" size="md" className="mb-8 rounded-full px-6 sm:mb-12">
          {t('home.exploreServices')}
        </Button>
      </div>

      <div
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="grid items-stretch gap-6 sm:gap-8 lg:grid-cols-12 lg:gap-12"
      >
        <div className="order-2 flex min-w-0 flex-col justify-between gap-4 lg:order-1 lg:col-span-5">
          <div className="divide-y divide-line border-y border-line">
            {scenarios.map((item, idx) => {
              const isOn = idx === active;
              const price = priceById.get(item.serviceId) ?? item.fallbackPrice;
              return (
                <button
                  key={item.serviceId}
                  type="button"
                  aria-pressed={isOn}
                  onClick={() => setActive(idx)}
                  className={`group flex w-full flex-col py-4 text-start transition-opacity sm:py-5 ${
                    isOn ? 'opacity-100' : 'opacity-65 hover:opacity-95'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="flex min-w-0 flex-1 items-baseline gap-2.5 sm:gap-3">
                      <span className={`shrink-0 font-mono text-xs font-semibold ${isOn ? 'text-yellow-dark' : 'text-muted'}`}>
                        0{idx + 1}
                      </span>
                      <span className="text-lg font-semibold tracking-tight text-navy sm:text-xl">{t(item.titleKey)}</span>
                    </span>
                    <span className="tnum shrink-0 font-mono text-sm font-medium text-muted">
                      {money(price)}
                    </span>
                  </div>

                  {isOn && (
                    <div className="mt-2.5 ps-6 sm:mt-3 sm:ps-7">
                      <p className="text-[15px] leading-relaxed text-muted">{t(item.textKey)}</p>
                      <span className="mt-3 block h-[2px] w-full overflow-hidden rounded-full bg-line">
                        <span key={active} className="animate-scrub block h-full w-full origin-left bg-yellow-dark rtl:origin-right" />
                      </span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          <div className="pt-2">
            <Button
              to={`/book?service=${current.serviceId}`}
              variant="primary"
              size="lg"
              className="h-auto min-h-12 w-full justify-center rounded-full px-6 py-3 text-center whitespace-normal sm:w-auto sm:px-8"
            >
              <span>{t('nav.bookNow')} · {t(current.titleKey)}</span>
              <ArrowRight size={16} className="shrink-0 rtl:rotate-180" aria-hidden />
            </Button>
          </div>
        </div>

        <ScrollScale className="order-1 min-w-0 lg:order-2 lg:col-span-7">
          <div className="relative h-full min-h-[250px] overflow-hidden rounded-2xl bg-navy shadow-pop sm:min-h-[340px] sm:rounded-3xl lg:min-h-[480px]">
            {scenarios.map((item, idx) => (
              <img
                key={item.serviceId}
                src={item.img}
                alt={t(item.altKey)}
                loading={idx === 0 ? 'eager' : 'lazy'}
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
                  idx === active ? 'opacity-100' : 'pointer-events-none opacity-0'
                }`}
              />
            ))}
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-navy/90 via-navy/20 to-transparent" />

            <div className="relative z-10 flex h-full flex-col justify-between p-5 sm:p-8">
              <div className="flex justify-end">
                <span className="tnum inline-flex items-center gap-2 rounded-full border border-white/15 bg-navy/80 px-3.5 py-1.5 font-mono text-xs font-medium text-yellow backdrop-blur-md sm:px-4">
                  {t('home.fromPrice', { price: money(currentPrice) })}
                </span>
              </div>

              <div className="flex items-end justify-between gap-4">
                <div className="max-w-md text-white">
                  <p className="font-mono text-xs text-yellow">0{active + 1} / 03</p>
                  <p className="mt-1 text-xl font-semibold tracking-tight sm:mt-1.5 sm:text-2xl">{t(current.titleKey)}</p>
                </div>
                <Link
                  to={`/book?service=${current.serviceId}`}
                  aria-label={t('nav.bookNow')}
                  className="grid size-11 shrink-0 place-items-center rounded-full bg-yellow text-navy transition-colors hover:bg-yellow-dark sm:size-12"
                >
                  <ChevronRight size={20} className="rtl:rotate-180" aria-hidden />
                </Link>
              </div>
            </div>
          </div>
        </ScrollScale>
      </div>
    </Section>
  );
}

/** Asymmetric Bento Editorial Grid for driver standards & guarantees. */
function EditorialBentoWhy() {
  const { t } = useI18n();
  return (
    <Section>
      <Heading title={t('home.whyTitle')} />

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="min-w-0 lg:sticky lg:top-24 lg:col-span-5 lg:self-start">
          <ScrollScale>
            <ParallaxImage
              src={mechanicNight}
              alt={t('home.mechPhotoAlt')}
              strength={72}
              className="h-[260px] rounded-2xl shadow-pop sm:h-[360px] sm:rounded-3xl lg:h-[490px]"
              overlay="bg-gradient-to-t from-navy/65 via-transparent to-transparent"
            />
          </ScrollScale>
        </div>

        <div className="grid min-w-0 gap-5 lg:col-span-7">
          <ScrollScale>
            <div className="on-dark relative overflow-hidden rounded-2xl bg-navy p-6 text-white sm:rounded-3xl sm:p-9">
              <div aria-hidden className="pointer-events-none absolute -end-6 -bottom-8 font-serif text-[88px] leading-none font-medium italic text-white/[0.06] select-none sm:-end-8 sm:-bottom-10 sm:text-[120px]">
                24×7
              </div>
              <span className="inline-flex size-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-yellow">
                <Moon size={18} aria-hidden />
              </span>
              <h3 className="mt-4 text-xl font-semibold tracking-tight text-white sm:mt-5 sm:text-2xl">{t('home.reason3.title')}</h3>
              <p className="mt-2 max-w-lg text-[15px] leading-relaxed text-white/75 sm:mt-2.5">{t('home.reason3.text')}</p>
            </div>
          </ScrollScale>

          <div className="grid gap-5 sm:grid-cols-2">
            <Reveal delay={80} className="h-full">
              <div className="flex h-full flex-col justify-between rounded-2xl border border-line bg-white p-6 sm:rounded-3xl sm:p-7">
                <div>
                  <span className="inline-flex size-10 items-center justify-center rounded-full border border-line bg-ground text-navy">
                    <IndianRupee size={18} aria-hidden />
                  </span>
                  <h3 className="mt-4 text-lg font-semibold text-navy sm:mt-5 sm:text-xl">{t('home.reason1.title')}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-muted">{t('home.reason1.text')}</p>
                </div>
              </div>
            </Reveal>

            <Reveal delay={140} className="h-full">
              <div className="flex h-full flex-col justify-between rounded-2xl border border-yellow/35 bg-yellow-soft p-6 sm:rounded-3xl sm:p-7">
                <div>
                  <span className="inline-flex size-10 items-center justify-center rounded-full border border-yellow/40 bg-white text-navy">
                    <UserCheck size={18} aria-hidden />
                  </span>
                  <h3 className="mt-4 text-lg font-semibold text-navy sm:mt-5 sm:text-xl">{t('home.reason2.title')}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-navy/80">{t('home.reason2.text')}</p>
                </div>
              </div>
            </Reveal>
          </div>

          <Reveal delay={180}>
            <div className="flex flex-col items-start gap-4 rounded-2xl border border-line bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:px-7 sm:py-5">
              <div className="flex min-w-0 flex-1 items-start gap-3.5 sm:items-center sm:gap-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-full border border-line bg-ground text-navy">
                  <MapPinned size={18} aria-hidden />
                </span>
                <div className="min-w-0">
                  <h3 className="text-lg font-semibold text-navy">{t('home.reason4.title')}</h3>
                  <p className="mt-0.5 text-sm text-muted">{t('home.reason4.text')}</p>
                </div>
              </div>
              <Button to="/services" variant="outline" size="sm" className="w-full justify-center rounded-full px-5 sm:w-auto">
                {t('nav.services')}
              </Button>
            </div>
          </Reveal>
        </div>
      </div>
    </Section>
  );
}

function ScrollTelemetryBanner() {
  const { t } = useI18n();
  return (
    <div className="on-dark border-y border-white/10 bg-navy py-5 text-white sm:py-6">
      <ScrollTrack direction={-1}>
        <div className="flex w-max min-w-full items-center justify-center gap-6 px-4 whitespace-nowrap font-serif text-xl font-medium italic text-white/85 sm:gap-10 sm:text-2xl">
          <span>{t('liveWeb.badge')}</span>
          <span aria-hidden className="text-yellow">✦</span>
          <span>{t('home.heroEmergency')}</span>
          <span aria-hidden className="text-yellow">✦</span>
          <span>{t('home.card1.title')}</span>
          <span aria-hidden className="text-yellow">✦</span>
          <span>{t('home.card2.title')}</span>
          <span aria-hidden className="text-yellow">✦</span>
          <span>{t('home.card3.title')}</span>
          <span aria-hidden className="text-yellow">✦</span>
          <span>{t('liveWeb.badge')}</span>
        </div>
      </ScrollTrack>
    </div>
  );
}

export function HomePage() {
  return (
    <>
      <Hero />
      <TelemetryStrip />
      <Section>
        <LiveDispatchShowcase />
      </Section>
      <ScrollTelemetryBanner />
      <InteractiveCapabilityStage />
      <EditorialBentoWhy />
      <EmergencyBand />
    </>
  );
}
