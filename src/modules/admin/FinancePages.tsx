import { useState } from 'react';
import { Copy, Download, Receipt, X } from 'lucide-react';
import { useSearchParams } from 'react-router';
import type { Transaction, TransactionStatus } from '@/types';
import { Button, ConfirmDialog, DataTable, EmptyState, Modal, Panel, Skeleton, Tabs, TransactionBadge } from '@/components/ui';
import { BarList, ColumnChart } from '@/components/charts';
import { TransactionFacts } from '@/components/booking/PaymentPanel';
import { useI18n } from '@/context/LanguageContext';
import { useToast } from '@/context/ToastContext';
import { useBookings, useTechnicians, useTransactions } from '@/hooks/data';
import { useAction } from '@/hooks/useAction';
import { services } from '@/services';
import { countBy, revenueByDay, revenueOf, toCsv } from '@/services/reporting';
import { startOfDay } from '@/services/technician';
import { AdminPage, SearchBox, StatStrip } from './shared';

type Filter = 'all' | TransactionStatus;

export function PaymentsPage() {
  const { data } = useTransactions();
  const [params, setParams] = useSearchParams();
  const booking = params.get('booking');
  const [filter, setFilter] = useState<Filter>('all');
  const [q, setQ] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const [refunding, setRefunding] = useState(false);
  const { busy, run } = useAction();
  const { t, txnStatusLabel, paymentMethodLabel, formatDateTime, money } = useI18n();
  if (!data) return <Skeleton rows={5} />;
  const scoped = booking ? data.filter((txn) => txn.bookingId === booking) : data;
  const needle = q.trim().toLowerCase();
  const rows = scoped.filter((txn) => (filter === 'all' || txn.status === filter) && [txn.id, txn.bookingId, txn.customerName].some((v) => v.toLowerCase().includes(needle)));
  const open = data.find((txn) => txn.id === openId);
  const filters: Filter[] = ['all', 'success', 'pending', 'failed', 'refunded'];
  return (
    <AdminPage title={t('admin.nav.payments')} text={t('admin.paymentsNote')}>
      <StatStrip items={[{ label: t('admin.collected'), value: money(revenueOf(data)) }, { label: t('paymentStatus.cash_due'), value: money(data.filter((txn) => txn.status === 'pending').reduce((s, txn) => s + txn.amount, 0)) }, { label: t('admin.refunded'), value: money(data.filter((txn) => txn.status === 'refunded').reduce((s, txn) => s + txn.amount, 0)) }, { label: t('admin.failedAttempts'), value: data.filter((txn) => txn.status === 'failed').length }]} />
      <div className="space-y-3">
        <Tabs label={t('admin.filterPayAria')} value={filter} onChange={setFilter} items={filters.map((f) => ({ value: f, label: f === 'all' ? t('account.filter.all') : txnStatusLabel(f), count: scoped.filter((txn) => f === 'all' || txn.status === f).length }))} />
        <div className="flex flex-wrap gap-3"><SearchBox label={t('admin.searchPayments')} value={q} onChange={setQ} />{booking && <Button variant="outline" onClick={() => setParams({})}><span dir="ltr">{booking}</span><X size={16} aria-label={t('admin.clearBookingFilter')} /></Button>}</div>
      </div>
      <Panel><DataTable<Transaction> rows={rows} rowKey={(txn) => txn.id} onRow={(txn) => setOpenId(txn.id)} empty={<EmptyState icon={Receipt} title={t('admin.noPaymentsMatch')} text={t('admin.noPaymentsMatchText')} />} columns={[
        { head: t('admin.col.transaction'), cell: (txn) => <><button type="button" dir="ltr" onClick={() => setOpenId(txn.id)} className="font-semibold text-blue hover:underline">{txn.id}</button><span className="block text-sm whitespace-nowrap text-muted">{formatDateTime(txn.createdAt)}</span></> },
        { head: t('admin.col.customer'), cell: (txn) => txn.customerName, from: '2xl' }, { head: t('admin.col.booking'), from: '4xl', cell: (txn) => <span dir="ltr" className="inline-block">{txn.bookingId}</span> }, { head: t('admin.col.method'), from: '2xl', cell: (txn) => paymentMethodLabel(txn.method) },
        { head: t('admin.col.status'), cell: (txn) => <TransactionBadge status={txn.status} /> }, { head: t('admin.col.amount'), right: true, cell: (txn) => <b>{money(txn.amount)}</b> },
      ]} /></Panel>
      <Modal open={!!open && !refunding} onClose={() => setOpenId(null)} title={t('admin.txnDetails')} footer={open && <>
        <Button variant="outline" to={`/admin/bookings/${open.bookingId}`}>{t('admin.viewBooking')}</Button>
        {open.status === 'success' && <Button variant="outline" className="text-red" onClick={() => setRefunding(true)}>{t('admin.refund')}</Button>}
        {open.status === 'pending' && <Button loading={busy} onClick={() => run(() => services.payments.confirmCash(open.bookingId), t('tech.cashConfirmed'))}>{t('admin.markCashReceived')}</Button>}
      </>}>{open && <TransactionFacts t={open} />}</Modal>
      <ConfirmDialog open={refunding && !!open} onClose={() => setRefunding(false)} danger title={t('admin.refundTitle', { amount: open ? money(open.amount) : '' })} confirmLabel={t('admin.refundConfirm')} message={t('admin.refundMessage')} onConfirm={() => run(() => services.payments.refund(open!.id), t('admin.refundToast'))} />
    </AdminPage>
  );
}

function ExportDialog({ csv, onClose }: { csv: string; onClose: () => void }) {
  const toast = useToast();
  const { t } = useI18n();
  const copy = async () => { try { await navigator.clipboard.writeText(csv); toast(t('admin.csvCopied'), 'success'); } catch { toast(t('admin.csvCopyBlocked'), 'error'); } };
  const download = () => {
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const a = document.createElement('a'); a.href = url; a.download = 'al-safa-bookings.csv'; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return (
    <Modal open wide onClose={onClose} title={t('admin.exportBookings')} footer={<><Button variant="outline" onClick={copy}><Copy size={17} aria-hidden />{t('admin.copyCsv')}</Button>{!import.meta.env.VITE_HOSTED_PREVIEW && <Button onClick={download}><Download size={17} aria-hidden />{t('admin.downloadCsv')}</Button>}</>}>
      <textarea readOnly dir="ltr" aria-label={t('admin.csvLabel')} value={csv} rows={12} className="w-full rounded-lg border border-line bg-ground p-3 text-sm whitespace-pre" />
    </Modal>
  );
}

export function ReportsPage() {
  const { data: bookings } = useBookings();
  const { data: payments } = useTransactions();
  const { data: techs } = useTechnicians();
  const [days, setDays] = useState<'7' | '14' | '30'>('30');
  const [exporting, setExporting] = useState(false);
  const { t, serviceName, areaName, statusLabel, money, formatDay } = useI18n();
  if (!bookings || !payments || !techs) return <Skeleton rows={5} />;
  const from = startOfDay(Number(days) - 1);
  const rows = bookings.filter((b) => Date.parse(b.createdAt) >= from);
  const paid = payments.filter((txn) => Date.parse(txn.updatedAt) >= from);
  const done = rows.filter((b) => b.status === 'completed');
  const closed = rows.filter((b) => b.status === 'completed' || b.status === 'cancelled').length;
  const techName = (id?: string) => techs.find((tc) => tc.id === id)?.name ?? '';
  const csv = () => toCsv([['Booking', 'Created', 'Service', 'Customer', 'Area', 'Technician', 'Status', 'Payment', 'Total INR'], ...rows.map((b) => [b.id, b.createdAt, serviceName(b.serviceId, b.serviceName), b.contact.name, areaName(b.location.areaId), techName(b.technicianId), statusLabel(b.status), b.paymentStatus, b.price.total])]);
  return (
    <AdminPage title={t('admin.reportsTitle')} action={<Button variant="outline" onClick={() => setExporting(true)}>{t('admin.exportBookings')}</Button>}>
      <Tabs label={t('admin.reportPeriodAria')} value={days} onChange={setDays} items={(['7', '14', '30'] as const).map((d) => ({ value: d, label: t('admin.lastNDays', { days: d }) }))} />
      <StatStrip items={[{ label: t('admin.col.bookings'), value: rows.length }, { label: t('admin.stat.revenue'), value: money(revenueOf(paid)) }, { label: t('admin.avgBill'), value: done.length ? money(done.reduce((s, b) => s + b.price.total, 0) / done.length) : t('ui.noData') }, { label: t('admin.completionRate'), value: closed ? `${Math.round((done.length / closed) * 100)}%` : t('ui.noData'), note: t('admin.completionNote') }]} />
      <Panel title={t('admin.revPerDay')}><div className="p-5"><ColumnChart label={t('admin.revPerDay')} data={revenueByDay(payments, Number(days), formatDay)} format={money} /></div></Panel>
      <div className="grid items-start gap-6 @3xl:grid-cols-2 @5xl:grid-cols-3">
        <Panel title={t('admin.byService')}><div className="p-5"><BarList data={countBy(rows, (b) => serviceName(b.serviceId, b.serviceName))} /></div></Panel>
        <Panel title={t('admin.busiestAreas')}><div className="p-5"><BarList data={countBy(rows, (b) => areaName(b.location.areaId)).slice(0, 7)} /></div></Panel>
        <Panel title={t('admin.jobsPerTech')}><div className="p-5"><BarList data={countBy(done, (b) => techName(b.technicianId))} /></div></Panel>
      </div>
      {exporting && <ExportDialog csv={csv()} onClose={() => setExporting(false)} />}
    </AdminPage>
  );
}
