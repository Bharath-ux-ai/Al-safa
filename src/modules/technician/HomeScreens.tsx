import { CircleCheck, ClipboardList } from 'lucide-react';
import { useNavigate } from 'react-router';
import type { Booking } from '@/types';
import { Badge, Button, EmptyState, Panel, PaymentBadge, Skeleton, Switch } from '@/components/ui';
import { BookingRow } from '@/components/booking/BookingParts';
import { ServiceIcon } from '@/components/brand/ServiceIcon';
import { RoadProgress } from '@/components/brand/RoadProgress';
import { Logo } from '@/components/brand/Logo';
import { useCurrentUser } from '@/context/AuthContext';
import { useI18n } from '@/context/LanguageContext';
import { areaById } from '@/data/areas';
import { useBookings, useTechnician } from '@/hooks/data';
import { useAction } from '@/hooks/useAction';
import { Screen } from '@/layouts/PhoneShell';
import { LoginForm } from '@/modules/auth/LoginForm';
import { useReturnTo } from '@/routes/RequireRole';
import { services } from '@/services';
import { isActive } from '@/services/booking/stateMachine';
import { technicianStats } from '@/services/technician';
import { driveMinutes, roadKm } from '@/utils/geo';
import { firstName } from '@/utils/format';

export function TechLogin() {
  const navigate = useNavigate(); const to = useReturnTo('/tech');
  const { t } = useI18n();
  return <Screen bare><div className="bg-navy px-5 pt-8 pb-7 text-white"><Logo dark /><h1 className="mt-6 text-3xl font-extrabold tracking-[-0.03em]">{t('tech.loginTitle')}</h1><p className="mt-1 text-white/75">{t('tech.loginText')}</p></div><div className="p-5"><LoginForm role="technician" onSuccess={() => navigate(to, { replace: true })} /></div></Screen>;
}

function JobCard({ job, baseArea }: { job: Booking; baseArea: string }) {
  const base = areaById(baseArea)!;
  const { t, serviceName, areaName, bookingProblem } = useI18n();
  return (
    <Panel className={job.status === 'assigned' ? 'border-2 border-yellow' : ''}>
      <div className="p-4">
        <div className="flex items-start gap-3"><ServiceIcon category={job.serviceCategory} size={26} className="mt-0.5 text-blue" /><div className="min-w-0 flex-1"><h3 className="text-lg leading-tight">{serviceName(job.serviceId, job.serviceName)}</h3><p className="tnum mt-0.5 text-[15px] text-muted">{t('tech.distTime', { area: areaName(job.location.areaId), km: roadKm(base, job.location).toFixed(1), min: driveMinutes(base, job.location) })}</p></div>{job.status === 'assigned' && <Badge tone="yellow">{t('tech.newBadge')}</Badge>}</div>
        <p className="mt-3 text-[15px]">{bookingProblem(job.problem)}</p>
        {job.status !== 'assigned' && <div className="mt-3"><RoadProgress status={job.status} compact /></div>}
        <Button to={`/tech/jobs/${job.id}`} className="mt-4 w-full" variant={job.status === 'assigned' ? 'accent' : 'primary'}>{job.status === 'assigned' ? t('tech.viewRespond') : t('tech.continueJob')}</Button>
      </div>
    </Panel>
  );
}

export function TechHome() {
  const user = useCurrentUser('technician');
  const { data: tech } = useTechnician(user.id);
  const { data: jobs } = useBookings({ technicianId: user.id });
  const { busy, run } = useAction();
  const { t, money } = useI18n();
  if (!tech || !jobs) return <Screen><Skeleton rows={4} /></Screen>;
  const stats = technicianStats(jobs);
  const active = jobs.filter(isActive);
  return (
    <Screen bare>
      <div className="on-dark rounded-b-3xl bg-navy px-5 pt-5 pb-6 text-white">
        <Logo dark /><h1 className="mt-4 text-[27px] font-extrabold tracking-[-0.03em]">{t('account.hello', { name: firstName(user.name) })}</h1>
        <div className="mt-4 flex items-center justify-between rounded-xl bg-navy-700 px-4 py-3.5"><div><b className="block">{tech.available ? t('tech.youOnline') : t('tech.youOffline')}</b><span className="text-sm text-white/75">{tech.available ? t('tech.canSendJobs') : t('tech.cantAssign')}</span></div>
          <Switch label={t('tech.availAria')} checked={tech.available} disabled={busy} onChange={(v) => run(() => services.technicians.setAvailability(tech.id, v), v ? t('tech.youOnline') : t('tech.youOffline'))} /></div>
        <dl className="tnum mt-5 grid grid-cols-3 gap-3">{([[t('tech.stat.active'), active.length], [t('tech.stat.doneToday'), stats.completedToday], [t('tech.stat.earnedToday'), money(stats.today)]] as const).map(([l, v]) => <div key={l}><dd className="text-2xl font-bold">{v}</dd><dt className="text-sm text-white/70">{l}</dt></div>)}</dl>
      </div>
      <div className="space-y-4 p-4 pb-8"><h2 className="text-lg">{t('tech.yourJobs')}</h2>
        {active.map((j) => <JobCard key={j.id} job={j} baseArea={tech.areaId} />)}
        {!active.length && <Panel><EmptyState icon={CircleCheck} title={t('tech.noJobsTitle')} text={tech.available ? t('tech.noJobsOnline') : t('tech.noJobsOffline')} /></Panel>}
      </div>
    </Screen>
  );
}

export function TechJobs() {
  const user = useCurrentUser('technician');
  const { data: tech } = useTechnician(user.id);
  const { data: jobs } = useBookings({ technicianId: user.id });
  const { t } = useI18n();
  if (!tech || !jobs) return <Screen title={t('tech.tab.jobs')}><Skeleton /></Screen>;
  const fresh = jobs.filter((b) => b.status === 'assigned');
  const current = jobs.filter((b) => isActive(b) && b.status !== 'assigned');
  return (
    <Screen title={t('tech.tab.jobs')}>
      <h2 className="text-lg">{t('tech.newlyAssigned')}</h2>
      {fresh.length ? fresh.map((j) => <JobCard key={j.id} job={j} baseArea={tech.areaId} />) : <Panel><EmptyState icon={ClipboardList} title={t('tech.nothingNew')} text={t('tech.nothingNewText')} /></Panel>}
      {current.length > 0 && <><h2 className="text-lg">{t('tech.accepted')}</h2>{current.map((j) => <JobCard key={j.id} job={j} baseArea={tech.areaId} />)}</>}
    </Screen>
  );
}

export function TechHistory() {
  const { data: jobs } = useBookings({ technicianId: useCurrentUser('technician').id });
  const { t, money } = useI18n();
  const past = jobs?.filter((b) => !isActive(b));
  return <Screen title={t('tech.jobHistory')}>{!past ? <Skeleton /> : <Panel className="divide-y divide-line overflow-hidden">{past.length ? past.map((b) => <BookingRow key={b.id} booking={b} to={`/tech/jobs/${b.id}`} aside={b.status === 'cancelled' ? undefined : <><PaymentBadge status={b.paymentStatus} /><span className="tnum text-sm font-semibold">{money(b.payout ?? 0)}</span></>} />) : <EmptyState icon={ClipboardList} title={t('tech.noPastJobs')} text={t('tech.noPastJobsText')} />}</Panel>}</Screen>;
}
