import { useState } from 'react';
import { CircleCheck, MapPin, Navigation, SearchX } from 'lucide-react';
import { useNavigate, useParams } from 'react-router';
import type { Booking, Technician } from '@/types';
import { Avatar, Button, ConfirmDialog, EmptyState, Facts, Panel, PaymentBadge, Plate, Skeleton, StatusBadge } from '@/components/ui';
import { RoadProgress } from '@/components/brand/RoadProgress';
import { VehicleArt } from '@/components/brand/VehicleArt';
import { CallButton } from '@/components/booking/CallButton';
import { Timeline, useWhenText } from '@/components/booking/BookingParts';
import { TrackingMap } from '@/components/maps/TrackingMap';
import { useCurrentUser } from '@/context/AuthContext';
import { useI18n } from '@/context/LanguageContext';
import { areaById } from '@/data/areas';
import { useBooking, useTechnician } from '@/hooks/data';
import { useAction } from '@/hooks/useAction';
import { useNow } from '@/hooks/useNow';
import type { MessageKey } from '@/i18n/locales/en';
import { Screen } from '@/layouts/PhoneShell';
import { services } from '@/services';
import { nextTechnicianStep } from '@/services/booking/stateMachine';
import { trackingSnapshot } from '@/services/tracking/simulatedTracking';

function OwnJob({ children, title, back }: { title: string; back: string; children: (b: Booking, t: Technician) => React.ReactNode }) {
  const { id } = useParams();
  const user = useCurrentUser('technician');
  const { data: job, loading } = useBooking(id);
  const { data: tech } = useTechnician(user.id);
  const { t } = useI18n();
  if ((loading && !job) || !tech) return <Screen title={title} back={back}><Skeleton /></Screen>;
  if (!job || job.technicianId !== user.id) return <Screen title={title} back={back}><Panel><EmptyState icon={SearchX} title={t('tech.notYourJob')} text={t('tech.notYourJobText')} action={<Button to="/tech/jobs">{t('tech.seeYourJobs')}</Button>} /></Panel></Screen>;
  return children(job, tech);
}

function JobActions({ job }: { job: Booking }) {
  const user = useCurrentUser('technician');
  const navigate = useNavigate();
  const { busy, run } = useAction();
  const [rejecting, setRejecting] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const { t, money } = useI18n();
  const step = nextTechnicianStep[job.status];
  const rejectReasons = [
    { value: 'Too far away', label: t('tech.rejectReason1') },
    { value: 'Missing a tool or part', label: t('tech.rejectReason2') },
    { value: 'Vehicle problem', label: t('tech.rejectReason3') },
    { value: 'Shift is ending', label: t('tech.rejectReason4') },
  ];

  const advance = async () => {
    if (!step) return;
    const toastMsg = t(`tech.toast.${step.status}` as MessageKey);
    const moved = await run(() => services.bookings.advance(job.id, user.id, step.status), toastMsg);
    if (moved?.status === 'on_the_way') navigate(`/tech/jobs/${job.id}/navigate`);
    if (moved?.status === 'arrived') navigate(`/tech/jobs/${job.id}`, { replace: true });
  };
  if (job.status === 'completed') {
    if (job.paymentStatus === 'cash_due') return <Button size="lg" variant="accent" className="w-full" loading={busy} onClick={() => run(() => services.payments.confirmCash(job.id), t('tech.cashConfirmed'))}>{t('tech.confirmCashBtn', { amount: money(job.price.total) })}</Button>;
    return <p className="flex items-center justify-center gap-2 font-medium"><CircleCheck size={20} className="text-green" aria-hidden />{job.paymentStatus === 'unpaid' ? t('tech.doneWaitingPay') : t('tech.doneAndPaid')}</p>;
  }
  if (!step) return null;
  const actionLabel = t(`tech.step.${job.status}` as MessageKey);
  return (
    <div className="flex gap-2.5">
      {job.status === 'assigned' && <Button size="lg" variant="outline" className="flex-1" onClick={() => setRejecting(true)}>{t('tech.rejectJob')}</Button>}
      <Button size="lg" variant="accent" className="flex-1" loading={busy} onClick={() => (step.status === 'completed' ? setFinishing(true) : advance())}>{actionLabel}</Button>
      <ConfirmDialog open={rejecting} onClose={() => setRejecting(false)} danger title={t('tech.rejectTitle')} confirmLabel={t('tech.rejectJob')} cancelLabel={t('tech.keepJob')} reasons={rejectReasons} message={t('tech.rejectMessage')}
        onConfirm={async (reason) => { if (await run(() => services.bookings.decline(job.id, user.id, reason), t('tech.jobRejected'))) navigate('/tech'); }} />
      <ConfirmDialog open={finishing} onClose={() => setFinishing(false)} title={t('tech.completeTitle')} confirmLabel={t('tech.completeConfirm')} message={t('tech.completeMessage', { amount: money(job.price.total) })} onConfirm={advance} />
    </div>
  );
}

export function TechJob() {
  const { t, serviceName, areaName, vehicleTypeLabel, fuelTypeLabel, money, bookingProblem } = useI18n();
  const whenText = useWhenText();
  return (
    <OwnJob title={t('tech.jobDetails')} back="/tech">{(job, tech) => {
      const base = areaById(tech.areaId)!;
      return (
        <Screen title={t('tech.jobDetails')} back={true} footer={job.status !== 'cancelled' && <JobActions job={job} />}>
          <div><div className="mb-3 flex items-start justify-between gap-3"><div><h2 className="text-2xl">{serviceName(job.serviceId, job.serviceName)}</h2><p dir="ltr" className="tnum w-fit text-sm text-muted">{job.id}</p></div><StatusBadge status={job.status} /></div><RoadProgress status={job.status} compact /></div>
          <Panel title={t('tech.problem')}><p className="p-4 text-[17px]">{bookingProblem(job.problem)}</p></Panel>
          <Panel title={t('tech.customer')}><div className="flex items-center gap-3 p-4"><Avatar name={job.contact.name} /><b className="min-w-0 flex-1">{job.contact.name}</b><CallButton name={job.contact.name} phone={job.contact.phone} /></div></Panel>
          <Panel title={t('tech.vehicle')}><div className="flex items-center gap-4 p-4"><VehicleArt type={job.vehicle.type} className="h-12" /><div><b className="block">{job.vehicle.make} {job.vehicle.model}</b><span className="mb-1.5 block text-sm text-muted">{vehicleTypeLabel(job.vehicle.type)}, {fuelTypeLabel(job.vehicle.fuel).toLowerCase()}</span><Plate reg={job.vehicle.registration} /></div></div></Panel>
          <Panel title={t('tech.location')} className="overflow-hidden">
            <TrackingMap mapKey={job.id} progress={trackingSnapshot(job, base, Date.now()).progress} technician={tech.name} viewer="technician" className="h-44" />
            <div className="p-4"><p className="flex gap-2"><MapPin size={19} className="mt-0.5 shrink-0 text-blue" aria-hidden /><span><b>{areaName(job.location.areaId)}</b><br />{[job.location.address, job.location.landmark].filter(Boolean).join(', ')}</span></p>
              {job.status !== 'assigned' && <Button to={`/tech/jobs/${job.id}/navigate`} variant="outline" className="mt-3 w-full"><Navigation size={17} aria-hidden />{t('tech.openRoute')}</Button>}</div>
          </Panel>
          <Panel className="px-4"><Facts rows={[[t('booking.fact.when'), whenText(job)], [t('tech.customerPays'), money(job.price.total)], [t('account.payment'), <PaymentBadge key="p" status={job.paymentStatus} />], job.payout ? [t('tech.yourShare'), money(job.payout)] : false]} /></Panel>
          <Panel title={t('tech.history')}><div className="p-4"><Timeline booking={job} /></div></Panel>
        </Screen>
      );
    }}</OwnJob>
  );
}

function Route({ job, tech }: { job: Booking; tech: Technician }) {
  const now = useNow(job.status === 'on_the_way');
  const { t, areaName } = useI18n();
  const snap = trackingSnapshot(job, areaById(tech.areaId)!, now);
  return (
    <Screen title={t('tech.route')} back={`/tech/jobs/${job.id}`} bare footer={<JobActions job={job} />}>
      <TrackingMap mapKey={job.id} progress={snap.progress} technician={tech.name} viewer="technician" className="h-[55%]" />
      <div className="space-y-4 p-4">
        <div className="flex items-baseline justify-between"><p className="tnum text-3xl font-bold">{snap.progress === 1 ? t('tech.arrived') : t('tech.minLeft', { min: snap.minutesLeft })}</p>{snap.progress < 1 && <p className="tnum text-lg text-muted">{t('tech.kmLeft', { km: snap.kmLeft.toFixed(1) })}</p>}</div>
        <p><b>{areaName(job.location.areaId)}</b><br /><span className="text-muted">{[job.location.address, job.location.landmark].filter(Boolean).join(', ')}</span></p>
        <CallButton name={job.contact.name} phone={job.contact.phone} label={t('tech.callCustomer')} className="w-full" />
        <p className="text-sm text-muted">{job.status === 'accepted' ? t('tech.routeAcceptedHint') : t('tech.routeDrivingHint')}</p>
      </div>
    </Screen>
  );
}
export function TechNavigate() {
  const { t } = useI18n();
  return <OwnJob title={t('tech.route')} back="/tech">{(job, tech) => <Route job={job} tech={tech} />}</OwnJob>;
}
