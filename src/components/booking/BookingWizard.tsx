import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { ArrowLeft, PauseCircle } from 'lucide-react';
import type { Booking } from '@/types';
import { Button, EmptyState, Skeleton } from '@/components/ui';
import { useCurrentUser } from '@/context/AuthContext';
import { useI18n } from '@/context/LanguageContext';
import { useCatalog, useSettings, useVehicles } from '@/hooks/data';
import { useAction } from '@/hooks/useAction';
import { clearSessionState, useSessionState } from '@/hooks/useSessionState';
import type { MessageKey } from '@/i18n/locales/en';
import { services } from '@/services';
import { hasErrors } from '@/utils/validation';
import { firstInvalidStep, newDraft, stepErrors, STEPS, toBooking, type Draft, type DraftErrors, type Step } from './draft';
import { ContactStep, LocationStep, ProblemStep, TimingStep } from './steps/DetailSteps';
import { ReviewStep } from './steps/ReviewStep';
import { ServiceStep } from './steps/ServiceStep';
import { VehicleStep } from './steps/VehicleStep';

/** Seven steps then a confirmation. Shared by the website and the customer app. */
export function BookingWizard({ onBooked }: { onBooked: (booking: Booking) => void }) {
  const user = useCurrentUser('customer');
  const { data: vehicles } = useVehicles(user.id);
  const { data: settings } = useSettings();
  const { data: catalog } = useCatalog();
  const [params] = useSearchParams();
  const key = `alsafa.draft.${user.id}`;
  const [saved, setSaved] = useSessionState<{ draft: Draft; step: Step }>(key, () => ({ draft: newDraft(user), step: 'service' }));
  const [errors, setErrors] = useState<DraftErrors>({});
  const { busy, run } = useAction();
  const heading = useRef<HTMLHeadingElement>(null);
  const { t } = useI18n();
  const { draft, step } = saved;
  const index = STEPS.indexOf(step);

  // A service link such as /book?service=svc-battery skips the first question.
  const wanted = params.get('service');
  useEffect(() => {
    if (wanted && catalog?.some((s) => s.id === wanted && s.enabled)) {
      setSaved((s) => ({ draft: { ...s.draft, serviceId: wanted }, step: s.step === 'service' ? 'vehicle' : s.step }));
    }
  }, [wanted, catalog, setSaved]);

  if (!vehicles || !settings || !catalog) return <Skeleton />;
  if (!settings.acceptingBookings) {
    return <EmptyState icon={PauseCircle} title={t('booking.pausedTitle')} text={t('booking.pausedText', { phone: settings.supportPhone })} />;
  }

  const update = (patch: Partial<Draft>) => { setSaved((s) => ({ ...s, draft: { ...s.draft, ...patch } })); setErrors({}); };
  const goTo = (next: Step) => { setErrors({}); setSaved((s) => ({ ...s, step: next })); requestAnimationFrame(() => { heading.current?.focus(); heading.current?.scrollIntoView({ block: 'nearest' }); }); };

  const next = async () => {
    if (step !== 'review') {
      const found = stepErrors(step, draft);
      setErrors(found);
      if (!hasErrors(found)) goTo(STEPS[index + 1]!);
      return;
    }
    const invalid = firstInvalidStep(draft);
    if (invalid) { goTo(invalid); setErrors(stepErrors(invalid, draft)); return; }
    const booking = await run(async () => {
      const input = toBooking(draft, user.id);
      const created = await services.bookings.create(input);
      if (!vehicles.some((v) => v.registration === input.vehicle.registration)) await services.customers.saveVehicle(user.id, input.vehicle);
      return created;
    });
    if (booking) { clearSessionState(key); onBooked(booking); }
  };

  const props = { draft, update, errors };
  return (
    <form className="@container" noValidate onSubmit={(e) => { e.preventDefault(); void next(); }}>
      <div className="mb-6">
        <p className="tnum text-sm font-medium text-muted">{t('booking.stepOf', { current: index + 1, total: STEPS.length })}</p>
        <h2 ref={heading} tabIndex={-1} className="mt-0.5 scroll-mt-24 text-2xl outline-none">{t(`booking.step.${step}` as MessageKey)}</h2>
        <div className="mt-3 flex gap-1.5" aria-hidden>{STEPS.map((s, i) => <span key={s} className={`h-1.5 flex-1 rounded-full ${i < index ? 'bg-navy' : i === index ? 'bg-yellow' : 'bg-line'}`} />)}</div>
      </div>
      {step === 'service' && <ServiceStep {...props} />}
      {step === 'vehicle' && <VehicleStep {...props} vehicles={vehicles} />}
      {step === 'contact' && <ContactStep {...props} />}
      {step === 'location' && <LocationStep {...props} />}
      {step === 'timing' && <TimingStep {...props} />}
      {step === 'problem' && <ProblemStep {...props} />}
      {step === 'review' && <ReviewStep draft={draft} goTo={goTo} />}
      <div className="mt-7 flex gap-3">
        {index > 0 && <Button variant="outline" size="lg" onClick={() => goTo(STEPS[index - 1]!)}><ArrowLeft size={18} className="rtl:rotate-180" aria-hidden />{t('booking.back')}</Button>}
        <Button type="submit" size="lg" className="flex-1" variant={step === 'review' ? 'accent' : 'primary'} loading={busy}>{step === 'review' ? t('booking.confirm') : t('booking.continue')}</Button>
      </div>
    </form>
  );
}
