import { useState } from 'react';
import { HardHat, SearchX, Users } from 'lucide-react';
import { Link, useParams } from 'react-router';
import { Avatar, Badge, Button, DataTable, EmptyState, Facts, Panel, Plate, Skeleton, Switch } from '@/components/ui';
import { useI18n } from '@/context/LanguageContext';
import { useBookings, useCustomers, useTechnicians, useTransactions, useVehicles } from '@/hooks/data';
import { useAction } from '@/hooks/useAction';
import { services } from '@/services';
import { isActive } from '@/services/booking/stateMachine';
import { revenueOf } from '@/services/reporting';
import { technicianStats } from '@/services/technician';
import { phoneText } from '@/utils/format';
import { AdminPage, SearchBox, StatStrip, useBookingColumns } from './shared';

const nameLink = (to: string, name: string, sub: string) => <span className="flex items-center gap-3"><Avatar name={name} size="sm" /><span className="min-w-0"><Link to={to} className="font-semibold text-blue hover:underline">{name}</Link><span dir="ltr" className="block text-sm break-all text-muted">{sub}</span></span></span>;
function Missing({ what, to }: { what: string; to: string }) {
  const { t } = useI18n();
  return <Panel><EmptyState icon={SearchX} title={t('admin.missingTitle', { what })} text={t('admin.missingText')} action={<Button to={to}>{t('ui.goBack')}</Button>} /></Panel>;
}

export function CustomersPage() {
  const { data } = useCustomers();
  const { data: bookings } = useBookings();
  const { data: payments } = useTransactions();
  const [q, setQ] = useState('');
  const { t, formatDate, money } = useI18n();
  if (!data || !bookings || !payments) return <Skeleton rows={5} />;
  const rows = data.filter((c) => [c.name, c.email, c.phone].some((v) => v.toLowerCase().includes(q.trim().toLowerCase())));
  return (
    <AdminPage title={t('admin.nav.customers')} text={t('admin.registeredCount', { count: data.length })}>
      <SearchBox label={t('admin.searchCustomers')} value={q} onChange={setQ} />
      <Panel><DataTable rows={rows} rowKey={(c) => c.id} to={(c) => `/admin/customers/${c.id}`} empty={<EmptyState icon={Users} title={t('admin.noCustomersMatch')} text={t('admin.noCustomersMatchText')} />} columns={[
        { head: t('admin.col.customer'), cell: (c) => nameLink(`/admin/customers/${c.id}`, c.name, c.email) },
        { head: t('admin.col.mobile'), from: '2xl', cell: (c) => <span dir="ltr" className="inline-block whitespace-nowrap">{phoneText(c.phone)}</span> },
        { head: t('admin.col.joined'), from: '4xl', cell: (c) => formatDate(c.createdAt) },
        { head: t('admin.col.bookings'), right: true, cell: (c) => bookings.filter((b) => b.customerId === c.id).length },
        { head: t('admin.col.spent'), right: true, cell: (c) => <b>{money(revenueOf(payments.filter((p) => p.customerId === c.id)))}</b> },
      ]} /></Panel>
    </AdminPage>
  );
}

export function CustomerDetailPage() {
  const { id = '' } = useParams();
  const { data: customers } = useCustomers();
  const { data: bookings } = useBookings({ customerId: id });
  const { data: vehicles } = useVehicles(id);
  const { data: payments } = useTransactions({ customerId: id });
  const { data: techs } = useTechnicians();
  const { t, formatDate, money } = useI18n();
  const cols = useBookingColumns(techs ?? [], true);
  if (!customers || !bookings || !vehicles || !techs || !payments) return <Skeleton rows={4} />;
  const c = customers.find((x) => x.id === id);
  const back = { to: '/admin/customers', label: t('admin.nav.customers') };
  if (!c) return <AdminPage title={t('role.customer')} back={back}><Missing what={t('role.customer')} to={back.to} /></AdminPage>;
  return (
    <AdminPage title={c.name} back={back}>
      <StatStrip items={[{ label: t('admin.col.bookings'), value: bookings.length }, { label: t('admin.col.completed'), value: bookings.filter((b) => b.status === 'completed').length }, { label: t('admin.col.spent'), value: money(revenueOf(payments)) }]} />
      <div className="grid items-start gap-6 @4xl:grid-cols-2">
        <Panel title={t('admin.contact')}><Facts className="px-5" rows={[[t('auth.email'), <span key="e" dir="ltr" className="inline-block">{c.email}</span>], [t('auth.mobile'), <span key="m" dir="ltr" className="inline-block">{phoneText(c.phone)}</span>], [t('admin.numberVerified'), c.phoneVerified ? t('ui.yesSimulated') : t('ui.no')], [t('admin.col.joined'), formatDate(c.createdAt)]]} /></Panel>
        <Panel title={t('admin.vehicles')}><ul className="divide-y divide-line px-5">{vehicles.map((v) => <li key={v.id} className="flex items-center justify-between gap-3 py-3"><b>{v.make} {v.model}</b><Plate reg={v.registration} /></li>)}{!vehicles.length && <li className="py-4 text-muted">{t('account.noVehiclesSaved')}</li>}</ul></Panel>
      </div>
      <Panel title={t('admin.bookingHistory')}><DataTable columns={cols} rows={bookings} rowKey={(b) => b.id} to={(b) => `/admin/bookings/${b.id}`} empty={<p className="p-5 text-muted">{t('account.emptyAll')}</p>} /></Panel>
    </AdminPage>
  );
}

export function TechniciansPage() {
  const { data } = useTechnicians();
  const { data: bookings } = useBookings();
  const { busy, run } = useAction();
  const { t, areaName, money } = useI18n();
  if (!data || !bookings) return <Skeleton rows={5} />;
  const jobs = (id: string) => bookings.filter((b) => b.technicianId === id);
  return (
    <AdminPage title={t('admin.nav.technicians')} text={t('admin.techOnlineCount', { online: data.filter((tc) => tc.available).length, total: data.length })}>
      <Panel><DataTable rows={data} rowKey={(tc) => tc.id} to={(tc) => `/admin/technicians/${tc.id}`} empty={<EmptyState icon={HardHat} title={t('admin.noTechs')} text={t('admin.noTechsText')} />} columns={[
        { head: t('admin.col.technician'), cell: (tc) => nameLink(`/admin/technicians/${tc.id}`, tc.name, areaName(tc.areaId)) },
        { head: t('admin.col.online'), cell: (tc) => <Switch label={t('admin.onlineSwitchAria', { name: tc.name })} checked={tc.available} disabled={busy} onChange={(v) => run(() => services.technicians.setAvailability(tc.id, v), t('admin.techStatusToast', { name: tc.name, state: v ? t('ui.online').toLowerCase() : t('ui.offline').toLowerCase() }))} /> },
        { head: t('admin.col.activeJobs'), right: true, from: '2xl', cell: (tc) => jobs(tc.id).filter(isActive).length },
        { head: t('admin.col.completed'), right: true, cell: (tc) => technicianStats(jobs(tc.id)).completed },
        { head: t('admin.col.avgArrival'), right: true, from: '4xl', cell: (tc) => { const a = technicianStats(jobs(tc.id)).averageArrival; return a === null ? t('ui.noData') : t('admin.minValue', { min: a }); } },
        { head: t('admin.col.earned30'), right: true, from: '2xl', cell: (tc) => <b>{money(technicianStats(jobs(tc.id)).month)}</b> },
      ]} /></Panel>
    </AdminPage>
  );
}

export function TechnicianDetailPage() {
  const { id = '' } = useParams();
  const { data: techs } = useTechnicians();
  const { data: jobs } = useBookings({ technicianId: id });
  const { busy, run } = useAction();
  const { t, areaName, categoryLabel, formatDate, money } = useI18n();
  const cols = useBookingColumns(techs ?? []);
  if (!techs || !jobs) return <Skeleton rows={4} />;
  const tech = techs.find((x) => x.id === id);
  const back = { to: '/admin/technicians', label: t('admin.nav.technicians') };
  if (!tech) return <AdminPage title={t('role.technician')} back={back}><Missing what={t('role.technician')} to={back.to} /></AdminPage>;
  const s = technicianStats(jobs);
  const active = jobs.filter(isActive);
  return (
    <AdminPage title={tech.name} back={back} action={<div className="flex items-center gap-3 font-medium">{tech.available ? t('ui.online') : t('ui.offline')}<Switch label={t('admin.onlineSwitchAria', { name: tech.name })} checked={tech.available} disabled={busy} onChange={(v) => run(() => services.technicians.setAvailability(tech.id, v))} /></div>}>
      <StatStrip items={[{ label: t('admin.col.activeJobs'), value: active.length }, { label: t('admin.col.completed'), value: s.completed }, { label: t('admin.col.avgArrival'), value: s.averageArrival === null ? t('ui.noData') : t('admin.minValue', { min: s.averageArrival }) }, { label: t('admin.col.earned30'), value: money(s.month) }]} />
      <Panel title={t('account.details')}><Facts className="px-5" rows={[[t('auth.mobile'), <span key="m" dir="ltr" className="inline-block">{phoneText(tech.phone)}</span>], [t('tech.baseArea'), areaName(tech.areaId)], [t('tech.van'), <Plate key="p" reg={tech.vanRegistration} commercial />], [t('tech.skills'), <span key="s" className="flex flex-wrap justify-end gap-1.5">{tech.skills.map((k) => <Badge key={k} tone="neutral">{categoryLabel(k)}</Badge>)}</span>], [t('admin.col.joined'), formatDate(tech.joinedAt)]]} /></Panel>
      <Panel title={t('admin.assignedJobs')}><DataTable columns={cols} rows={active} rowKey={(b) => b.id} to={(b) => `/admin/bookings/${b.id}`} empty={<p className="p-5 text-muted">{t('admin.nothingAssigned')}</p>} /></Panel>
      <Panel title={t('admin.pastJobs')}><DataTable columns={cols} rows={jobs.filter((b) => !isActive(b)).slice(0, 15)} rowKey={(b) => b.id} to={(b) => `/admin/bookings/${b.id}`} empty={<p className="p-5 text-muted">{t('tech.noPastJobs')}</p>} /></Panel>
    </AdminPage>
  );
}
