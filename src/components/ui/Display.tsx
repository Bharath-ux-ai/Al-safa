import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import type { BookingStatus, PaymentStatus, TransactionStatus } from '@/types';
import { BOOKING_STATUS, PAYMENT_STATUS, TRANSACTION_STATUS, type Tone } from '@/constants';
import { useI18n } from '@/context/LanguageContext';
import { initials, plateText } from '@/utils/format';

const tones: Record<Tone, string> = {
  neutral: 'bg-[#e8ecf3] text-navy', blue: 'bg-blue-soft text-blue-dark', yellow: 'bg-yellow-soft text-[#7a5200]',
  green: 'bg-green-soft text-[#0c6447]', red: 'bg-red-soft text-red',
};
export const Badge = ({ tone, children }: { tone: Tone; children: ReactNode }) => (
  <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-[13px] font-semibold whitespace-nowrap ${tones[tone]}`}>{children}</span>
);
export const StatusBadge = ({ status }: { status: BookingStatus }) => {
  const { statusLabel } = useI18n();
  return <Badge tone={BOOKING_STATUS[status].tone}>{statusLabel(status)}</Badge>;
};
export const PaymentBadge = ({ status }: { status: PaymentStatus }) => {
  const { paymentStatusLabel } = useI18n();
  return <Badge tone={PAYMENT_STATUS[status].tone}>{paymentStatusLabel(status)}</Badge>;
};
export const TransactionBadge = ({ status }: { status: TransactionStatus }) => {
  const { txnStatusLabel } = useI18n();
  return <Badge tone={TRANSACTION_STATUS[status].tone}>{txnStatusLabel(status)}</Badge>;
};

export const Panel = ({ children, className = '', title, action }: { children: ReactNode; className?: string; title?: string; action?: ReactNode }) => (
  <section className={`rounded-xl border border-line bg-white ${className}`}>
    {title && <div className="flex min-h-14 items-center justify-between gap-3 border-b border-line px-5 py-2"><h2 className="text-base">{title}</h2>{action}</div>}
    {children}
  </section>
);

/** An Indian number plate. White for private vehicles, yellow for commercial ones. */
export const Plate = ({ reg, commercial }: { reg: string; commercial?: boolean }) => (
  <span dir="ltr" className={`tnum inline-flex items-center overflow-hidden rounded-[5px] border border-navy text-[13px] font-bold whitespace-nowrap ${commercial ? 'bg-yellow' : 'bg-white'}`}>
    <span aria-hidden className="grid self-stretch bg-blue px-1 text-[8px] font-bold text-white"><span className="self-end pb-0.5">IND</span></span>
    <span className="px-1.5 py-0.5">{plateText(reg)}</span>
  </span>
);

export const Avatar = ({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' | 'lg' }) => (
  <span aria-hidden className={`grid shrink-0 place-items-center rounded-full bg-navy-700 font-bold text-white ${{ sm: 'size-8 text-xs', md: 'size-11 text-sm', lg: 'size-16 text-xl' }[size]}`}>{initials(name)}</span>
);

export const Skeleton = ({ rows = 3 }: { rows?: number }) => {
  const { t } = useI18n();
  return (
    <div role="status" aria-label={t('ui.loading')} className="space-y-3">
      {Array.from({ length: rows }, (_, i) => <div key={i} className="h-20 animate-pulse rounded-xl bg-[#e4e9f2]" />)}
    </div>
  );
};

export const EmptyState = ({ icon: Icon, title, text, action }: { icon: LucideIcon; title: string; text: string; action?: ReactNode }) => (
  <div className="flex flex-col items-center px-6 py-12 text-center">
    <Icon size={30} strokeWidth={1.75} className="mb-3 text-blue" aria-hidden />
    <h3 className="text-lg">{title}</h3>
    <p className="mt-1 mb-5 max-w-sm text-[15px] text-muted">{text}</p>
    {action}
  </div>
);

/** Label and value rows. */
export const Facts = ({ rows, className = '' }: { rows: Array<[string, ReactNode] | false | undefined>; className?: string }) => (
  <dl className={`divide-y divide-line text-[15px] ${className}`}>
    {rows.map((r) => r && (
      <div key={r[0]} className="flex items-baseline justify-between gap-4 py-2.5">
        <dt className="max-w-[46%] text-muted">{r[0]}</dt><dd className="min-w-0 flex-1 text-end font-medium break-words">{r[1]}</dd>
      </div>
    ))}
  </dl>
);

export const PrototypeNote = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <p className={`rounded-lg bg-yellow-soft px-3.5 py-2.5 text-sm text-[#6b4800] ${className}`}>{children}</p>
);

export function Tabs<T extends string>({ value, onChange, items, label }: { value: T; onChange: (v: T) => void; items: Array<{ value: T; label: string; count?: number }>; label: string }) {
  return (
    <div role="group" aria-label={label} className="no-bar flex gap-1 overflow-x-auto rounded-lg bg-[#e6ebf4] p-1">
      {items.map((i) => (
        <button key={i.value} type="button" aria-pressed={value === i.value} onClick={() => onChange(i.value)}
          className={`min-h-9 flex-1 rounded-md px-3 text-sm font-semibold whitespace-nowrap transition-colors ${value === i.value ? 'bg-white text-navy shadow-sm' : 'text-muted hover:text-navy'}`}>
          {i.label}{i.count !== undefined && <span className="tnum ms-1.5 opacity-70">{i.count}</span>}
        </button>
      ))}
    </div>
  );
}
