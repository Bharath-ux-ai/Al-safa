import { useEffect, useState } from 'react';
import { Clock, Navigation } from 'lucide-react';
import { Button, Panel, Reveal, ScrollScale, Skeleton } from '@/components/ui';
import { TrackingMap } from '@/components/maps/TrackingMap';
import { PriceBreakdown } from '@/components/booking/PriceBreakdown';
import { ServiceIcon } from '@/components/brand/ServiceIcon';
import { useI18n } from '@/context/LanguageContext';
import { useBookings, useCatalog, useSettings, useTechnicians } from '@/hooks/data';
import { useNow } from '@/hooks/useNow';
import { calculateQuote, isNight } from '@/services/booking/pricing';
import { firstName } from '@/utils/format';
import type { BookingStatus } from '@/types';

const statusTone: Record<BookingStatus, string> = {
  pending: 'border-amber-200/80 bg-amber-50/70 text-amber-950',
  assigned: 'border-amber-200/80 bg-amber-50/70 text-amber-950',
  accepted: 'border-blue/20 bg-blue-soft/80 text-navy',
  on_the_way: 'border-navy bg-navy text-white',
  arrived: 'border-emerald-200 bg-emerald-50 text-emerald-900',
  in_progress: 'border-emerald-700 bg-emerald-700 text-white',
  completed: 'border-line bg-ground text-muted',
  cancelled: 'border-line bg-ground text-muted',
};

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

/** Interactive real-time dispatch console: clicking any ticket updates the tracked route & responder live. */
export function LiveDispatchShowcase() {
  const reduced = useReducedMotion();
  const now = useNow(!reduced, 120);
  const { data: bookings } = useBookings();
  const { data: techs } = useTechnicians();
  const { t, areaName, serviceName, statusLabel } = useI18n();
  const [selectedBookingId, setSelectedBookingId] = useState<string>('');

  const onlineTechs = techs?.filter((tc) => tc.available) ?? [];
  const totalTechs = techs?.length ?? 0;

  const feed = (bookings ?? [])
    .slice()
    .sort((a, b) => {
      const aActive = a.status !== 'completed' && a.status !== 'cancelled' ? 0 : 1;
      const bActive = b.status !== 'completed' && b.status !== 'cancelled' ? 0 : 1;
      if (aActive !== bActive) return aActive - bActive;
      return b.createdAt.localeCompare(a.createdAt);
    })
    .slice(0, 4);

  const techById = new Map((techs ?? []).map((tc) => [tc.id, tc]));
  const activeBooking = feed.find((b) => b.id === selectedBookingId) ?? feed[0];
  const activeTech =
    (activeBooking?.technicianId ? techById.get(activeBooking.technicianId) : undefined) ??
    onlineTechs[0] ??
    techs?.[0];

  const seedOffset = activeBooking ? (activeBooking.id.charCodeAt(activeBooking.id.length - 1) % 7) * 0.08 : 0;
  const cycle = ((now / 15000 + seedOffset) % 1);
  const progress = reduced ? 0.58 : 0.1 + cycle * 0.82;
  const etaMin = Math.max(2, Math.round((1 - progress) * 14));
  const kmLeft = Math.max(0.4, (1 - progress) * 4.8).toFixed(1);

  return (
    <div className="grid items-stretch gap-6 sm:gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-10">
      <ScrollScale className="min-w-0">
        <Reveal variant="start" className="h-full min-w-0">
          <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-xs sm:rounded-3xl">
            <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3.5 sm:px-6 sm:py-4">
              <div className="flex items-center gap-2.5">
                <span className="size-2 shrink-0 rounded-full bg-emerald-600" aria-hidden />
                <span className="text-sm font-semibold text-navy">{t('liveWeb.trackerTitle')}</span>
              </div>
              <span className="tnum inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line bg-ground px-3 py-1 font-mono text-xs font-medium text-navy">
                <Navigation size={11} aria-hidden />
                {kmLeft} km
              </span>
            </div>
            <TrackingMap
              mapKey={activeBooking?.id ?? 'AS-HOME-14'}
              progress={progress}
              technician={activeTech?.name ?? 'Imran Pasha'}
              className="min-h-[240px] flex-1 sm:min-h-[320px] lg:min-h-[360px]"
            />
            <div className="flex flex-col items-start justify-between gap-3 border-t border-line bg-white px-4 py-4 sm:flex-row sm:items-center sm:gap-4 sm:px-6 sm:py-5">
              <div>
                <p className="text-base font-semibold tracking-tight text-navy sm:text-lg">
                  {t('liveWeb.trackerEta', {
                    tech: activeTech ? firstName(activeTech.name) : 'Imran',
                    min: etaMin,
                  })}
                </p>
                <p className="mt-0.5 text-sm text-muted">
                  {t('liveWeb.trackerSpeed', { km: kmLeft })}
                  {activeBooking ? ` · ${areaName(activeBooking.location.areaId)}` : ''}
                </p>
              </div>
              <Button to="/how-it-works#coverage" variant="outline" size="sm" className="w-full justify-center rounded-full px-4 sm:w-auto">
                {t('liveWeb.trackerExplore')}
              </Button>
            </div>
          </div>
        </Reveal>
      </ScrollScale>

      <Reveal variant="end" delay={100} className="min-w-0">
        <ScrollScale className="h-full">
          <div className="flex h-full flex-col justify-between rounded-2xl border border-line bg-white p-5 shadow-xs sm:rounded-3xl sm:p-7">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold tracking-[-0.02em] text-navy sm:text-2xl">{t('liveWeb.feedHeading')}</h2>
                <p className="mt-1 text-sm text-muted">{t('liveWeb.trackerSub')}</p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-ground px-3 py-1 font-mono text-xs font-semibold text-navy">
                <span className="size-1.5 rounded-full bg-emerald-600" aria-hidden />
                {t('liveWeb.feedLiveTag')}
              </span>
            </div>

            <div className="mt-5 space-y-2.5 sm:mt-6">
              {!bookings && <Skeleton rows={4} />}
              {feed.map((b, idx) => {
                const tech = b.technicianId ? techById.get(b.technicianId) : undefined;
                const isSelected = activeBooking?.id === b.id;
                return (
                  <Reveal key={b.id} delay={idx * 65}>
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setSelectedBookingId(b.id)}
                      className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-3.5 text-start transition-colors ${
                        isSelected
                          ? 'border-navy bg-ground/90'
                          : 'border-line bg-white hover:border-navy/30 hover:bg-ground/40'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className={`grid size-9 shrink-0 place-items-center rounded-xl border ${
                          isSelected ? 'border-navy bg-navy text-yellow' : 'border-line bg-ground text-navy'
                        }`}>
                          <ServiceIcon category={b.serviceCategory} size={17} />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-navy">{serviceName(b.serviceId, b.serviceName)}</p>
                          <p className="truncate text-xs text-muted">
                            {areaName(b.location.areaId)}
                            {tech ? ` · ${firstName(tech.name)}` : ''}
                          </p>
                        </div>
                      </div>
                      <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusTone[b.status]}`}>
                        {statusLabel(b.status)}
                      </span>
                    </button>
                  </Reveal>
                );
              })}
            </div>
          </div>

          <div className="mt-6 flex flex-col items-start justify-between gap-3 border-t border-line pt-5 sm:flex-row sm:items-center">
            <p className="text-sm font-medium text-muted">
              {t('liveWeb.fleetStatus', { online: onlineTechs.length, total: totalTechs })}
            </p>
            <Button
              to={activeBooking ? `/book?service=${activeBooking.serviceId}` : '/book'}
              size="sm"
              variant="primary"
              className="w-full justify-center rounded-full px-5 sm:w-auto"
            >
              {t('nav.bookNow')}
            </Button>
          </div>
          </div>
        </ScrollScale>
      </Reveal>
    </div>
  );
}

/** Interactive transparent quote calculator powered by pricing engine + store settings. */
export function PriceEstimator() {
  const { data: catalog } = useCatalog();
  const { data: settings } = useSettings();
  const { t, service, money } = useI18n();

  const enabled = (catalog ?? []).filter((s) => s.enabled);
  const [selectedId, setSelectedId] = useState<string>('');
  const [timing, setTiming] = useState<'immediate' | 'scheduled'>('immediate');
  const [night, setNight] = useState<boolean>(() => isNight(new Date()));

  const chosen = enabled.find((s) => s.id === selectedId) ?? enabled[0];

  if (!catalog || !settings || !chosen) {
    return <Skeleton rows={5} />;
  }

  const localized = service(chosen);
  const referenceDate = night ? new Date(2027, 0, 1, 23, 0) : new Date(2027, 0, 1, 14, 0);
  const quote = calculateQuote({
    basePrice: chosen.basePrice,
    timing,
    at: referenceDate,
    settings,
  });

  return (
    <Panel className="grid min-w-0 gap-6 overflow-hidden rounded-2xl border-line p-4 sm:gap-8 sm:rounded-3xl sm:p-8 lg:grid-cols-[1.15fr_1fr] lg:items-start">
      <div className="min-w-0 space-y-5 sm:space-y-6">
        <div>
          <label htmlFor="estimator-service" className="block text-sm font-semibold text-navy">
            {t('servicesPage.selectService')}
          </label>
          <select
            id="estimator-service"
            value={chosen.id}
            onChange={(e) => setSelectedId(e.target.value)}
            className="mt-2 min-h-12 w-full max-w-full min-w-0 truncate rounded-xl border border-line bg-white px-3.5 text-sm font-medium text-navy transition-colors hover:border-navy/35 focus-visible:border-navy focus-visible:outline-2 focus-visible:outline-yellow-dark sm:px-4 sm:text-base"
          >
            {enabled.map((raw) => {
              const s = service(raw);
              return (
                <option key={s.id} value={s.id}>
                  {s.symptom} ({money(s.basePrice)})
                </option>
              );
            })}
          </select>
          <p className="mt-2.5 text-sm leading-relaxed text-muted">{localized.description}</p>
        </div>

        <div>
          <p className="text-sm font-semibold text-navy">{t('servicesPage.timingLabel')}</p>
          <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2 sm:gap-3">
            {(['immediate', 'scheduled'] as const).map((opt) => (
              <button
                key={opt}
                type="button"
                aria-pressed={timing === opt}
                onClick={() => setTiming(opt)}
                className={`flex min-h-11 items-center gap-2.5 rounded-xl border px-4 py-2.5 text-start text-sm font-medium transition-colors ${
                  timing === opt
                    ? 'border-navy bg-navy text-white'
                    : 'border-line bg-white text-navy hover:border-navy/35'
                }`}
              >
                <Clock size={15} className="shrink-0" aria-hidden />
                <span>{opt === 'immediate' ? t('servicesPage.immediateOpt') : t('servicesPage.scheduledOpt')}</span>
              </button>
            ))}
          </div>
        </div>

        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-line bg-ground/60 px-4 py-3.5">
          <span className="text-sm font-medium text-navy">{t('servicesPage.nightToggle')}</span>
          <input
            type="checkbox"
            checked={night}
            onChange={(e) => setNight(e.target.checked)}
            className="size-4 shrink-0 accent-navy"
          />
        </label>
      </div>

      <div className="min-w-0 rounded-2xl border border-line bg-ground/65 p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-3.5">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-line bg-white text-navy">
            <ServiceIcon category={chosen.category} size={20} />
          </span>
          <div className="min-w-0">
            <h3 className="truncate font-semibold text-navy">{localized.name}</h3>
            <p className="text-xs text-muted">{t('home.fromPrice', { price: money(chosen.basePrice) })}</p>
          </div>
        </div>

        <PriceBreakdown price={quote} />

        <Button to={`/book?service=${chosen.id}`} variant="accent" size="lg" className="mt-6 w-full justify-center rounded-full">
          {t('servicesPage.bookSelected')}
        </Button>
      </div>
    </Panel>
  );
}

/** Live fleet unit readiness cards backed by store technicians. */
export function LiveFleetReadiness() {
  const { data: techs } = useTechnicians();
  const { t, areaName, categoryShortLabel } = useI18n();

  if (!techs) return <Skeleton rows={4} />;

  return (
    <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
      {techs.map((tech, idx) => (
        <Reveal key={tech.id} delay={idx * 60} className="h-full">
          <div className="flex h-full flex-col justify-between rounded-2xl border border-line bg-white p-5 transition-shadow hover:shadow-md sm:p-6">
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-lg font-semibold text-navy">{tech.name}</h3>
                  <p className="mt-0.5 text-sm text-muted">{areaName(tech.areaId)}</p>
                </div>
                <span
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                    tech.available
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                      : 'border-line bg-ground text-muted'
                  }`}
                >
                  <span className={`size-1.5 rounded-full ${tech.available ? 'bg-emerald-600' : 'bg-muted/60'}`} />
                  {tech.available ? t('coverage.unitCardReady') : t('coverage.unitCardBusy')}
                </span>
              </div>

              <div className="mt-4">
                <span
                  dir="ltr"
                  className="tnum inline-block rounded-md border border-line bg-ground px-2.5 py-1 font-mono text-xs font-medium text-navy"
                >
                  {tech.vanRegistration}
                </span>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-1.5 border-t border-line/80 pt-4">
              {tech.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full border border-line bg-ground/70 px-2.5 py-0.5 text-xs font-medium text-navy/80"
                >
                  {categoryShortLabel(skill)}
                </span>
              ))}
            </div>
          </div>
        </Reveal>
      ))}
    </div>
  );
}
