import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { ArrowRight, ChevronRight, MapPin, Phone } from 'lucide-react';
import { Button, Reveal, ScrollRule, ScrollScale, Skeleton } from '@/components/ui';
import { ServiceIcon } from '@/components/brand/ServiceIcon';
import { CoverageMap } from '@/components/maps/CoverageMap';
import { useI18n } from '@/context/LanguageContext';
import { AREAS, areaById } from '@/data/areas';
import { useCatalog, useSettings, useTechnicians } from '@/hooks/data';
import type { MessageKey } from '@/i18n/locales/en';
import type { ServiceCategory } from '@/types';
import { driveMinutes } from '@/utils/geo';

export const Section = ({ children, className = '', id }: { children: React.ReactNode; className?: string; id?: string }) => (
  <section id={id} className={`px-4 py-14 sm:py-18 lg:px-6 lg:py-24 ${className}`}>
    <div className="mx-auto max-w-[1104px]">{children}</div>
  </section>
);

export const Heading = ({ title, text, eyebrow, as: Tag = 'h2' }: { title: string; text?: string; eyebrow?: string; as?: 'h1' | 'h2' }) => (
  <Reveal>
    <div className="mb-9 max-w-2xl sm:mb-12">
      {eyebrow && <p className="mb-2 text-xs font-semibold text-yellow-dark sm:text-sm">{eyebrow}</p>}
      <Tag className="text-2xl leading-[1.14] font-semibold tracking-[-0.025em] sm:text-3xl lg:text-[42px]">{title}</Tag>
      <ScrollRule className="mt-4 w-14" />
      {text && <p className="mt-3.5 text-base leading-relaxed text-muted sm:text-lg">{text}</p>}
    </div>
  </Reveal>
);

/** Services presented cleanly in driver language. */
export function ServiceList({ detailed, category = 'all' }: { detailed?: boolean; category?: ServiceCategory | 'all' }) {
  const { data } = useCatalog();
  const { service, money } = useI18n();
  if (!data) return <Skeleton rows={5} />;

  const items = data.filter((s) => s.enabled && (category === 'all' || s.category === category));

  if (detailed) {
    return (
      <div className="grid gap-4 sm:gap-5 lg:grid-cols-2">
        {items.map((raw, i) => {
          const s = service(raw);
          return (
            <Reveal key={s.id} delay={i * 45} className="h-full">
              <Link
                to={`/book?service=${s.id}`}
                className="group flex h-full flex-col justify-between rounded-2xl border border-line bg-white p-5 transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-navy/25 hover:shadow-pop sm:p-6"
              >
                <div>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                    <div className="flex items-center gap-3.5">
                      <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-line bg-ground/70 text-navy transition-colors group-hover:border-yellow/40 group-hover:bg-yellow-soft/60">
                        <ServiceIcon category={s.category} size={22} />
                      </span>
                      <div className="min-w-0">
                        <span className="font-mono text-xs font-semibold text-yellow-dark">0{i + 1}</span>
                        <h3 className="text-lg font-semibold tracking-tight text-navy sm:text-xl">{s.symptom}</h3>
                        <p className="text-sm text-muted">{s.name}</p>
                      </div>
                    </div>
                    <span className="tnum inline-flex shrink-0 self-start items-center gap-1 rounded-full border border-line bg-ground px-3 py-1 font-mono text-sm font-medium text-navy">
                      {money(s.basePrice)}
                      <ChevronRight size={15} className="text-muted transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" aria-hidden />
                    </span>
                  </div>
                  <p className="mt-4 text-[15px] leading-relaxed text-muted">{s.description}</p>
                </div>
                <p className="mt-5 border-t border-line/80 pt-3.5 text-sm font-medium text-navy/80">
                  {s.includes.join(' · ')}
                </p>
              </Link>
            </Reveal>
          );
        })}
      </div>
    );
  }

  return (
    <ul className="divide-y divide-line border-y border-line">
      {items.map((raw, i) => {
        const s = service(raw);
        return (
          <li key={s.id}>
            <Reveal delay={i * 40}>
              <Link
                to={`/book?service=${s.id}`}
                className="group grid grid-cols-[28px_1fr_auto] items-start gap-x-3 py-4 transition-colors hover:bg-ground/80 sm:gap-x-4 sm:px-4 sm:py-5 lg:grid-cols-[32px_1fr_1.3fr_110px] lg:items-center lg:gap-x-8"
              >
                <ServiceIcon category={s.category} size={22} className="mt-0.5 text-navy lg:mt-0" />
                <span>
                  <b className="block text-lg font-semibold tracking-tight sm:text-xl">{s.symptom}</b>
                  <span className="text-sm text-muted">{s.name}</span>
                </span>
                <span className="col-span-2 col-start-2 row-start-2 mt-2 text-sm text-muted sm:text-[15px] lg:col-span-1 lg:col-start-3 lg:row-start-1 lg:mt-0">
                  {s.description}
                </span>
                <span className="tnum flex items-center justify-end gap-1.5 font-mono text-sm font-semibold sm:gap-2 sm:text-base">
                  {money(s.basePrice)}
                  <ChevronRight size={17} className="text-muted transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" aria-hidden />
                </span>
              </Link>
            </Reveal>
          </li>
        );
      })}
    </ul>
  );
}

const stepKeys: ReadonlyArray<readonly [MessageKey, MessageKey]> = [
  ['steps.1.title', 'steps.1.text'],
  ['steps.2.title', 'steps.2.text'],
  ['steps.3.title', 'steps.3.text'],
  ['steps.4.title', 'steps.4.text'],
];

/** Architectural numbered 4-step workflow grid with scroll-drawn step rules. */
export function Steps() {
  const { t } = useI18n();
  return (
    <ol className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4 lg:gap-7">
      {stepKeys.map(([titleKey, textKey], i) => (
        <li key={titleKey}>
          <Reveal delay={i * 90} className="h-full">
            <div className="flex h-full flex-col pt-2">
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs font-semibold text-yellow-dark">0{i + 1}</span>
                <ScrollRule className="flex-1" />
              </div>
              <h3 className="mt-4 text-lg font-semibold tracking-tight text-navy sm:mt-5 sm:text-xl">{t(titleKey)}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">{t(textKey)}</p>
            </div>
          </Reveal>
        </li>
      ))}
    </ol>
  );
}

export function Coverage() {
  const [params] = useSearchParams();
  const [selected, setSelected] = useState(areaById(params.get('area') ?? '')?.id ?? 'koramangala');
  const { data: techs } = useTechnicians();
  const { t, areaName, areaNear } = useI18n();
  const area = areaById(selected)!;
  const name = areaName(area.id);
  const near = areaNear(area.id, area.near);
  const nearest = techs?.filter((tc) => tc.available).map((tc) => ({ t: tc, min: driveMinutes(areaById(tc.areaId)!, area) })).sort((a, b) => a.min - b.min)[0];
  return (
    <div className="grid items-center gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
      <ScrollScale className="min-w-0">
        <Reveal variant="start" className="min-w-0">
          <CoverageMap selected={selected} onSelect={setSelected} className="w-full rounded-2xl border border-white/10 shadow-pop" />
        </Reveal>
      </ScrollScale>
      <Reveal variant="end" delay={100} className="min-w-0">
        <div>
          <h3 className="flex items-center gap-2 text-2xl font-semibold text-yellow"><MapPin size={20} aria-hidden />{name}</h3>
          <p className="mt-2 text-base text-white/75 sm:text-lg">{t('coverage.including', { near })}</p>
          {nearest && (
            <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
              <p className="font-mono text-sm text-white/95">{t('coverage.nearest', { min: nearest.min })}</p>
              <p className="mt-1 text-sm text-white/70">
                {nearest.t.name} · <span dir="ltr" className="font-mono text-yellow">{nearest.t.vanRegistration}</span>
              </p>
            </div>
          )}
          <Button to="/book" variant="accent" size="lg" className="mt-6 w-full justify-center rounded-full px-7 sm:w-auto">
            {t('coverage.bookIn', { area: name })}
          </Button>
          <div className="mt-7 flex flex-wrap gap-2 sm:mt-8" aria-label={t('coverage.allAreas')}>
            {AREAS.map((a) => (
              <button
                key={a.id}
                type="button"
                aria-pressed={a.id === selected}
                onClick={() => setSelected(a.id)}
                className={`min-h-9 rounded-full border px-3 text-xs font-medium transition-colors sm:px-3.5 sm:text-sm ${
                  a.id === selected
                    ? 'border-yellow bg-yellow text-navy'
                    : 'border-white/15 bg-white/[0.06] text-white/85 hover:bg-white/15'
                }`}
              >
                {areaName(a.id)}
              </button>
            ))}
          </div>
        </div>
      </Reveal>
    </div>
  );
}

export function EmergencyBand() {
  const { data: s } = useSettings();
  const { t } = useI18n();
  return (
    <section className="on-dark relative overflow-hidden border-t border-white/10 bg-navy px-4 py-14 text-white sm:py-16 lg:px-6 lg:py-20">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 end-0 size-96 rounded-full bg-yellow/[0.08] blur-3xl"
      />
      <Reveal variant="scale">
        <div className="relative mx-auto flex max-w-[1104px] flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-2xl font-semibold tracking-[-0.025em] sm:text-3xl lg:text-[40px]">{t('emergency.title')}</h2>
            <p className="mt-2 text-base text-white/70 sm:text-lg">{t('emergency.subtitle')}</p>
          </div>
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:gap-5">
            <Button to="/book" variant="accent" size="lg" className="w-full justify-center rounded-full px-7 sm:w-auto">
              <span>{t('emergency.cta')}</span>
              <ArrowRight size={17} className="rtl:rotate-180" aria-hidden />
            </Button>
            <span className="tnum flex items-center gap-2 font-mono text-lg font-medium text-yellow">
              <Phone size={18} aria-hidden />
              <span dir="ltr">{s?.supportPhone}</span>
            </span>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
