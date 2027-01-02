import { Truck } from 'lucide-react';
import type { BookingStatus } from '@/types';
import { BOOKING_FLOW } from '@/constants';
import { useI18n } from '@/context/LanguageContext';

/** Booking progress drawn as a stretch of road, with the truck parked at the current step. */
export function RoadProgress({ status, compact }: { status: BookingStatus; compact?: boolean }) {
  const { t, statusLabel } = useI18n();
  if (status === 'cancelled') return null;
  const step = BOOKING_FLOW.indexOf(status);
  const pct = (step / (BOOKING_FLOW.length - 1)) * 100;
  const edge = `calc(20px + (100% - 40px) * ${pct / 100})`;
  return (
    <div role="img" aria-label={t('tracking.roadAria', { step: step + 1, total: BOOKING_FLOW.length, label: statusLabel(status) })}>
      <div dir="ltr" className="relative h-10 overflow-hidden rounded-lg bg-navy">
        <div className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 opacity-40" style={{ background: 'repeating-linear-gradient(90deg,#fff 0 14px,transparent 14px 26px)' }} />
        <div className="absolute top-1/2 left-0 h-[3px] -translate-y-1/2 bg-yellow transition-[width] duration-700" style={{ width: edge }} />
        <span className="absolute top-1/2 grid h-7 w-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-md bg-yellow text-navy transition-[left] duration-700" style={{ left: edge }}><Truck size={18} /></span>
      </div>
      {!compact && (
        <ol className="mt-2 hidden justify-between gap-2 text-center text-xs leading-tight @2xl:flex">
          {BOOKING_FLOW.map((s, i) => (
            <li key={s} className={i === step ? 'font-bold text-navy' : i < step ? 'font-medium text-navy' : 'text-muted'}>{statusLabel(s)}</li>
          ))}
        </ol>
      )}
    </div>
  );
}
