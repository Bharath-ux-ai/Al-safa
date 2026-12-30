import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { ChevronRight, MapPin, Phone } from 'lucide-react';
import { Button, Skeleton } from '@/components/ui';
import { ServiceIcon } from '@/components/brand/ServiceIcon';
import { CoverageMap } from '@/components/maps/CoverageMap';
import { useI18n } from '@/context/LanguageContext';
import { AREAS, areaById } from '@/data/areas';
import { useCatalog, useSettings, useTechnicians } from '@/hooks/data';
import type { MessageKey } from '@/i18n/locales/en';
import { driveMinutes } from '@/utils/geo';

export const Section = ({ children, className = '', id }: { children: React.ReactNode; className?: string; id?: string }) => (
  <section id={id} className={`px-4 py-16 lg:px-6 lg:py-24 ${className}`}><div className="mx-auto max-w-[1104px]">{children}</div></section>
);
export const Heading = ({ title, text, as: Tag = 'h2' }: { title: string; text?: string; as?: 'h1' | 'h2' }) => (
  <div className="mb-10 max-w-2xl"><Tag className="text-3xl leading-tight font-extrabold tracking-[-0.03em] lg:text-[42px]">{title}</Tag>{text && <p className="mt-3 text-lg text-muted">{text}</p>}</div>
);

/** Services written the way a stranded driver would say them. */
export function ServiceList({ detailed }: { detailed?: boolean }) {
  const { data } = useCatalog();
  const { service, money } = useI18n();
  if (!data) return <Skeleton rows={5} />;
  return (
    <ul className="divide-y divide-line border-y border-line">
      {data.filter((s) => s.enabled).map((raw) => {
        const s = service(raw);
        return (
          <li key={s.id}>
            <Link to={`/book?service=${s.id}`} className="group grid grid-cols-[32px_1fr_auto] items-start gap-x-4 py-5 transition-colors hover:bg-blue-soft/60 sm:px-4 lg:grid-cols-[32px_1fr_1.3fr_104px] lg:items-center lg:gap-x-8">
              <ServiceIcon category={s.category} size={28} className="mt-0.5 text-blue lg:mt-0" />
              <span><b className="block text-xl tracking-tight">{s.symptom}</b><span className="text-[15px] text-muted">{s.name}</span></span>
              <span className="col-span-2 col-start-2 row-start-2 mt-2 text-[15px] text-muted lg:col-span-1 lg:col-start-3 lg:row-start-1 lg:mt-0">{s.description}
                {detailed && <span className="mt-2 block text-navy">{s.includes.join(', ')}.</span>}
              </span>
              <span className="tnum flex items-center justify-end gap-2 text-lg font-bold">{money(s.basePrice)}<ChevronRight size={20} className="text-muted transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" aria-hidden /></span>
            </Link>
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
export function Steps() {
  const { t } = useI18n();
  return (
    <ol className="relative grid gap-8 lg:grid-cols-4 lg:gap-6">
      {stepKeys.map(([titleKey, textKey], i) => (
        <li key={titleKey} className="relative ps-16 lg:pt-20 lg:ps-0">
          {i < 3 && <span aria-hidden className="absolute top-12 start-[23px] h-full border-s-4 border-dashed border-yellow lg:top-[22px] lg:start-14 lg:h-0 lg:w-[calc(100%-2.5rem)] lg:border-t-4 lg:border-s-0" />}
          <span className="tnum absolute top-0 start-0 grid size-12 place-items-center rounded-full bg-navy text-lg font-bold text-white">{i + 1}</span>
          <h3 className="text-xl">{t(titleKey)}</h3><p className="mt-1.5 text-muted">{t(textKey)}</p>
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
      <CoverageMap selected={selected} onSelect={setSelected} className="w-full rounded-2xl" />
      <div>
        <h3 className="flex items-center gap-2 text-2xl text-yellow"><MapPin aria-hidden />{name}</h3>
        <p className="mt-2 text-lg text-white/80">{t('coverage.including', { near })}</p>
        {nearest && <p className="mt-5 text-lg">{t('coverage.nearest', { min: nearest.min })}</p>}
        <Button to="/book" variant="accent" size="lg" className="mt-6">{t('coverage.bookIn', { area: name })}</Button>
        <div className="mt-8 flex flex-wrap gap-2" aria-label={t('coverage.allAreas')}>
          {AREAS.map((a) => <button key={a.id} type="button" aria-pressed={a.id === selected} onClick={() => setSelected(a.id)} className={`min-h-9 rounded-md px-3 text-sm font-medium ${a.id === selected ? 'bg-yellow text-navy' : 'bg-white/10 text-white hover:bg-white/20'}`}>{areaName(a.id)}</button>)}
        </div>
      </div>
    </div>
  );
}

export function EmergencyBand() {
  const { data: s } = useSettings();
  const { t } = useI18n();
  return (
    <section className="bg-yellow px-4 py-12 lg:px-6">
      <div className="mx-auto flex max-w-[1104px] flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div><h2 className="text-3xl font-extrabold tracking-[-0.03em]">{t('emergency.title')}</h2><p className="mt-1 text-lg">{t('emergency.subtitle')}</p></div>
        <div className="flex flex-wrap items-center gap-3">
          <Button to="/book" size="lg" className="bg-navy hover:bg-navy-800">{t('emergency.cta')}</Button>
          <span className="tnum flex items-center gap-2 text-xl font-bold"><Phone size={20} aria-hidden /><span dir="ltr">{s?.supportPhone}</span></span>
        </div>
      </div>
    </section>
  );
}
