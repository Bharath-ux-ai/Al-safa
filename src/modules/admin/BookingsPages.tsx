import { useState } from 'react';
import { ClipboardList, SearchX } from 'lucide-react';
import { useParams, useSearchParams } from 'react-router';
import type { Booking, BookingStatus } from '@/types';
import { Badge, Button, ConfirmDialog, DataTable, EmptyState, Panel, PaymentBadge, Select, Skeleton, Tabs } from '@/components/ui';
import { BookingFacts, Timeline } from '@/components/booking/BookingParts';
import { CancelBooking } from '@/components/booking/CancelBooking';
import { PriceBreakdown } from '@/components/booking/PriceBreakdown';
import { TrackingView } from '@/components/booking/TrackingView';
import { useI18n } from '@/context/LanguageContext';
import { areaById, areaName as areaNameRaw } from '@/data/areas';
import { useBooking, useBookings, useCatalog, useTechnicians, useTransactions } from '@/hooks/data';
import { useAction } from '@/hooks/useAction';
import type { MessageKey } from '@/i18n/locales/en';
import { services } from '@/services';
import { adminStatusOptions, canAssign, isActive } from '@/services/booking/stateMachine';
import { driveMinutes } from '@/utils/geo';
import { AdminPage, SearchBox, useBookingColumns } from './shared';

type Group = 'all' | 'pending' | 'active' | 'completed' | 'cancelled';
const inGroup = (b: Booking, g: Group) => g === 'all' || (g === 'active' ? isActive(b) && b.status !== 'pending' : b.status === g);

const groupKeys: Record<Group, MessageKey> = {
  all: 'account.filter.all',
  pending: 'status.pending.label',
  active: 'account.filter.active',
  completed: 'account.filter.completed',
  cancelled: 'account.filter.cancelled',
};

export function BookingsPage() {
  const { data } = useBookings();
  const { data: techs } = useTechnicians();
  const { data: catalog } = useCatalog();
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState('');
  const [serviceFilter, setServiceFilter] = useState('all');
  const { t, service, areaName } = useI18n();
  const cols = useBookingColumns(techs ?? []);
  const group = (params.get('status') ?? 'all') as Group;
  if (!data || !techs || !catalog) return <Skeleton rows={5} />;
  const needle = q.trim().toLowerCase().replaceAll(' ', '');
  const rows = data.filter((b) => inGroup(b, group) && (serviceFilter === 'all' || b.serviceId === serviceFilter)
    && (!needle || [b.id, b.contact.name, b.contact.phone, b.vehicle.registration, areaName(b.location.areaId), areaNameRaw(b.location.areaId)].some((v) => v.toLowerCase().replaceAll(' ', '').includes(needle))));
  return (
    <AdminPage title={t('admin.nav.bookings')}>
      <div className="space-y-3">
        <Tabs label={t('admin.filterStatusAria')} value={group} onChange={(g) => setParams(g === 'all' ? {} : { status: g })} items={(Object.keys(groupKeys) as Group[]).map((g) => ({ value: g, label: t(groupKeys[g]), count: data.filter((b) => inGroup(b, g)).length }))} />
        <div className="flex flex-wrap gap-3"><SearchBox label={t('admin.searchBookings')} value={q} onChange={setQ} />
          <select aria-label={t('admin.filterServiceAria')} value={serviceFilter} onChange={(e) => setServiceFilter(e.target.value)} className="h-11 rounded-lg border border-line bg-white px-3 text-base"><option value="all">{t('admin.allServices')}</option>{catalog.map((raw) => { const s = service(raw); return <option key={s.id} value={s.id}>{s.name}</option>; })}</select></div>
      </div>
      <Panel><DataTable columns={cols} rows={rows} rowKey={(b) => b.id} to={(b) => `/admin/bookings/${b.id}`} empty={<EmptyState icon={ClipboardList} title={t('admin.noBookingsMatch')} text={t('admin.noBookingsMatchText')} action={<Button variant="outline" onClick={() => { setQ(''); setServiceFilter('all'); setParams({}); }}>{t('admin.clearFilters')}</Button>} />} /></Panel>
    </AdminPage>
  );
}

function AssignPanel({ booking }: { booking: Booking }) {
  const { data: techs } = useTechnicians();
  const { data: all } = useBookings();
  const { busy, run } = useAction();
  const { t, areaName, categoryLabel } = useI18n();
  if (!techs || !all) return <Skeleton rows={2} />;
  const rows = techs.map((tc) => ({
    t: tc, min: driveMinutes(areaById(tc.areaId)!, booking.location), skilled: tc.skills.includes(booking.serviceCategory),
    jobs: all.filter((b) => b.technicianId === tc.id && b.id !== booking.id && isActive(b)).length, declined: booking.declinedBy.includes(tc.id),
  })).sort((a, b) => Number(b.t.available) - Number(a.t.available) || Number(b.skilled) - Number(a.skilled) || a.min - b.min);
  return (
    <Panel title={booking.technicianId ? t('admin.changeTech') : t('admin.assignATech')}>
      <ul className="divide-y divide-line px-5">
        {rows.map(({ t: tech, min, skilled, jobs, declined }) => (
          <li key={tech.id} className="flex items-center gap-3 py-3">
            <span className="min-w-0 flex-1"><b className="block leading-snug">{tech.name}</b><span className="tnum block text-sm text-muted">{jobs ? t('admin.techEtaActive', { area: areaName(tech.areaId), min, count: jobs }) : t('admin.techEta', { area: areaName(tech.areaId), min })}</span>
              <span className="mt-1 flex flex-wrap gap-1.5 empty:hidden">{!skilled && <Badge tone="neutral">{t('admin.noSkill', { category: categoryLabel(booking.serviceCategory).toLowerCase() })}</Badge>}{declined && <Badge tone="red">{t('admin.rejectedThisJob')}</Badge>}</span></span>
            {booking.technicianId === tech.id ? <Badge tone="blue">{t('admin.current')}</Badge> : tech.available
              ? <Button size="sm" variant={booking.technicianId ? 'outline' : 'primary'} disabled={busy} aria-label={t('admin.assignAria', { name: tech.name })} onClick={() => run(() => services.bookings.assign(booking.id, tech.id), t('ui.assignedTo', { name: tech.name }))}>{t('admin.assign')}</Button> : <span className="text-sm text-muted">{t('ui.offline')}</span>}
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function StatusPanel({ booking }: { booking: Booking }) {
  const [status, setStatus] = useState<BookingStatus | ''>('');
  const [confirming, setConfirming] = useState(false);
  const { run } = useAction();
  const { t, statusLabel } = useI18n();
  const options = adminStatusOptions(booking);
  const chosen = status && options.includes(status) ? status : '';
  const cancelReasons = [
    { value: 'Customer asked to cancel', label: t('admin.cancelReason1') },
    { value: 'No technician available', label: t('admin.cancelReason2') },
    { value: 'Duplicate booking', label: t('admin.cancelReason3') },
    { value: 'Can’t reach the customer', label: t('admin.cancelReason4') },
  ];
  return (
    <Panel title={t('admin.changeStatus')}><div className="space-y-3 p-5">
      {options.length ? <>
        <Select label={t('admin.newStatus')} placeholder={t('admin.chooseStatus')} value={chosen} onChange={(e) => setStatus(e.target.value as BookingStatus)} options={options.map((s) => ({ value: s, label: statusLabel(s) }))} />
        <Button className="w-full" disabled={!chosen} onClick={() => setConfirming(true)}>{t('admin.updateStatus')}</Button></> : <p className="text-[15px] text-muted">{t('admin.assignFirstHint')}</p>}
      <CancelBooking booking={booking} by="Dispatch" className="w-full" reasons={cancelReasons} />
      {chosen && <ConfirmDialog open={confirming} onClose={() => setConfirming(false)} title={t('admin.moveStatusTitle', { status: statusLabel(chosen).toLowerCase() })} confirmLabel={t('admin.updateStatus')} message={t('admin.moveStatusMessage')}
        onConfirm={() => run(() => services.bookings.setStatus(booking.id, chosen), t('admin.statusUpdated'))} />}
    </div></Panel>
  );
}

export function BookingDetailPage() {
  const { id } = useParams();
  const { data: b, loading } = useBooking(id);
  const { data: payments } = useTransactions({ bookingId: id });
  const { t, serviceName, areaName, statusLabel, timelineNote } = useI18n();
  const back = { to: '/admin/bookings', label: t('admin.nav.bookings') };
  if (loading && !b) return <Skeleton rows={5} />;
  if (!b) return <AdminPage title={t('account.notFoundTitle')} back={back}><Panel><EmptyState icon={SearchX} title={t('admin.noSuchBooking')} text={t('admin.noSuchBookingText')} action={<Button to="/admin/bookings">{t('admin.seeAllBookings')}</Button>} /></Panel></AdminPage>;
  return (
    <AdminPage title={`${serviceName(b.serviceId, b.serviceName)}, ${areaName(b.location.areaId)}`} back={back}>
      <div className="grid items-start gap-6 @4xl:grid-cols-[1.55fr_1fr]">
        <div className="space-y-6">
          <Panel className="p-5">{b.status === 'cancelled' ? <div><Badge tone="red">{statusLabel('cancelled')}</Badge><p className="mt-2 text-muted">{timelineNote(b.timeline.at(-1)?.note)}</p></div> : <TrackingView booking={b} viewer="admin" />}</Panel>
          <Panel title={t('account.bookingDetails')}><div className="px-5"><BookingFacts booking={b} showContact /></div></Panel>
          <Panel title={t('account.payment')} action={<PaymentBadge status={b.paymentStatus} />}><div className="p-5"><PriceBreakdown price={b.price} />{!!payments?.length && <Button to={`/admin/payments?booking=${b.id}`} variant="outline" className="mt-4">{t('admin.viewTransactions')}</Button>}</div></Panel>
        </div>
        <div className="space-y-6">
          {canAssign(b) && <AssignPanel booking={b} />}
          {isActive(b) && <StatusPanel booking={b} />}
          <Panel title={t('admin.timeline')}><div className="p-5"><Timeline booking={b} /></div></Panel>
        </div>
      </div>
    </AdminPage>
  );
}
