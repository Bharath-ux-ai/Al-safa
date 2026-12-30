import { useNavigate } from 'react-router';
import { ClipboardList } from 'lucide-react';
import { Button, DataTable, EmptyState, Panel, Skeleton } from '@/components/ui';
import { BarList, ColumnChart } from '@/components/charts';
import { ServiceIcon } from '@/components/brand/ServiceIcon';
import { Logo } from '@/components/brand/Logo';
import { BOOKING_FLOW } from '@/constants';
import { useI18n } from '@/context/LanguageContext';
import { useBookings, useTechnicians, useTransactions } from '@/hooks/data';
import { useNow } from '@/hooks/useNow';
import { LoginForm } from '@/modules/auth/LoginForm';
import { useReturnTo } from '@/routes/RequireRole';
import { isActive } from '@/services/booking/stateMachine';
import { revenueByDay, revenueOf } from '@/services/reporting';
import { AdminPage, StatStrip, useBookingColumns } from './shared';

export function AdminLogin() {
  const navigate = useNavigate(); const to = useReturnTo('/admin');
  const { t } = useI18n();
  return <main className="grid min-h-[calc(100dvh-44px)] place-items-center bg-navy px-4 py-10"><div className="w-full max-w-md rounded-2xl bg-white p-6 sm:p-8"><Logo /><h1 className="mt-6 mb-6 text-3xl font-extrabold tracking-[-0.03em]">{t('admin.loginTitle')}</h1><LoginForm role="admin" onSuccess={() => navigate(to, { replace: true })} /></div></main>;
}

export function OverviewPage() {
  const { data: bookings } = useBookings();
  const { data: techs } = useTechnicians();
  const { data: payments } = useTransactions();
  const now = useNow(true, 30_000);
  const { t, serviceName, areaName, statusLabel, money, formatDay } = useI18n();
  const cols = useBookingColumns(techs ?? []);
  if (!bookings || !techs || !payments) return <Skeleton rows={5} />;
  const pending = bookings.filter((b) => b.status === 'pending');
  const free = techs.filter((tc) => tc.available).length;
  const statuses = [...BOOKING_FLOW, 'cancelled' as const].map((s) => ({ label: statusLabel(s), value: bookings.filter((b) => b.status === s).length }));
  return (
    <AdminPage title={t('admin.overviewTitle')} text={t('admin.overviewText')}>
      {pending.length > 0 && (
        <section className="overflow-hidden rounded-xl bg-yellow">
          <h2 className="px-5 pt-4 pb-2 text-lg">{pending.length === 1 ? t('admin.pendingOne') : t('admin.pendingMany', { count: pending.length })}</h2>
          <ul className="divide-y divide-navy/15 px-5 pb-2">{pending.slice(0, 4).map((b) => (
            <li key={b.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3"><ServiceIcon category={b.serviceCategory} /><span className="min-w-52 flex-1"><b className="block">{t('admin.serviceInArea', { service: serviceName(b.serviceId, b.serviceName), area: areaName(b.location.areaId) })}</b><span className="tnum text-[15px]">{t('admin.waitingMin', { name: b.contact.name, min: Math.max(0, Math.round((now - Date.parse(b.createdAt)) / 60_000)) })}</span></span><Button to={`/admin/bookings/${b.id}`} className="w-full bg-navy hover:bg-navy-800 @2xl:w-auto">{t('admin.assignTech')}</Button></li>
          ))}</ul>
        </section>
      )}
      <StatStrip items={[
        { label: t('admin.stat.totalBookings'), value: bookings.length },
        { label: t('admin.stat.activeBookings'), value: bookings.filter(isActive).length },
        { label: t('admin.stat.completedJobs'), value: bookings.filter((b) => b.status === 'completed').length },
        { label: t('admin.stat.revenue'), value: money(revenueOf(payments)) },
        { label: t('admin.stat.availableTechs'), value: t('admin.ofTotal', { free, total: techs.length }) },
      ]} />
      <div className="grid items-start gap-6 @4xl:grid-cols-[1.5fr_1fr]">
        <Panel title={t('admin.rev14Days')}><div className="p-5"><ColumnChart label={t('admin.revPerDay')} data={revenueByDay(payments, 14, formatDay)} format={money} /></div></Panel>
        <Panel title={t('admin.byStatus')}><div className="p-5"><BarList data={statuses.filter((s) => s.value > 0)} /></div></Panel>
      </div>
      <Panel title={t('admin.recentBookings')} action={<Button to="/admin/bookings" size="sm" variant="ghost">{t('account.seeAll')}</Button>}>
        <DataTable columns={cols} rows={bookings.slice(0, 7)} rowKey={(b) => b.id} to={(b) => `/admin/bookings/${b.id}`} empty={<EmptyState icon={ClipboardList} title={t('account.emptyAll')} text={t('admin.noBookingsText')} />} />
      </Panel>
    </AdminPage>
  );
}
