import type { ReactNode } from 'react';
import { ChevronLeft, Search } from 'lucide-react';
import { Link } from 'react-router';
import type { Booking, Technician } from '@/types';
import { type Column, StatusBadge } from '@/components/ui';
import { useI18n } from '@/context/LanguageContext';

export const AdminPage = ({ title, text, action, back, children }: { title: string; text?: string; action?: ReactNode; back?: { to: string; label: string }; children: ReactNode }) => (
  <>
    {back && <Link to={back.to} className="mb-3 -ms-1 inline-flex min-h-9 items-center gap-1 text-[15px] font-medium text-muted hover:text-navy"><ChevronLeft size={18} className="rtl:rotate-180" aria-hidden />{back.label}</Link>}
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><h1 className="text-[28px] leading-tight font-extrabold tracking-[-0.03em]">{title}</h1>{text && <p className="mt-1 text-muted">{text}</p>}</div>{action}</div>
    <div className="space-y-6">{children}</div>
  </>
);

export const SearchBox = ({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) => (
  <div className="relative min-w-52 flex-1"><Search size={18} aria-hidden className="absolute top-1/2 start-3.5 -translate-y-1/2 text-muted" /><input type="search" aria-label={label} placeholder={label} value={value} onChange={(e) => onChange(e.target.value)} className="h-11 w-full rounded-lg border border-line bg-white pe-3 ps-10.5 text-base placeholder:text-muted hover:border-navy/40" /></div>
);

/** Figures in one strip, divided by rules instead of boxed into cards. */
export const StatStrip = ({ items }: { items: Array<{ label: string; value: ReactNode; note?: string }> }) => (
  <dl className="tnum grid grid-cols-2 overflow-hidden rounded-xl border border-line bg-white @3xl:flex">
    {items.map((i) => <div key={i.label} className="-mt-px -ms-px flex-1 border-t border-s border-line px-5 py-4 last:odd:col-span-2"><dt className="text-sm text-muted">{i.label}</dt><dd className="mt-0.5 text-[28px] leading-tight font-bold tracking-tight">{i.value}</dd>{i.note && <dd className="text-sm text-muted">{i.note}</dd>}</div>)}
  </dl>
);

export function useBookingColumns(techs: Technician[], hideCustomer = false): Column<Booking>[] {
  const { t, serviceName, areaName, formatDateTime, money } = useI18n();
  const all: Array<Column<Booking> | false> = [
    { head: t('admin.col.booking'), cell: (b) => <><Link to={`/admin/bookings/${b.id}`} dir="ltr" className="inline-block font-semibold whitespace-nowrap text-blue hover:underline">{b.id}</Link><span className="block text-sm whitespace-nowrap text-muted">{formatDateTime(b.createdAt)}</span></> },
    { head: t('admin.col.service'), cell: (b) => <><span className="font-medium">{serviceName(b.serviceId, b.serviceName)}</span><span className="block text-sm text-muted">{areaName(b.location.areaId)}</span><span className="mt-1 block @2xl:hidden"><StatusBadge status={b.status} /></span></> },
    !hideCustomer && { head: t('admin.col.customer'), from: '2xl', cell: (b) => b.contact.name },
    { head: t('admin.col.technician'), from: '4xl', cell: (b) => techs.find((tc) => tc.id === b.technicianId)?.name ?? <span className="text-muted">{t('ui.notAssigned')}</span> },
    { head: t('admin.col.status'), from: '2xl', cell: (b) => <StatusBadge status={b.status} /> },
    { head: t('admin.col.total'), right: true, from: '2xl', cell: (b) => <b>{money(b.price.total)}</b> },
  ];
  return all.filter((c) => c !== false);
}
