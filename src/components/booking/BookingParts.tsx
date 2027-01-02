import type { ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router';
import type { Booking } from '@/types';
import { useI18n } from '@/context/LanguageContext';
import { Facts, Plate, StatusBadge } from '@/components/ui';
import { ServiceIcon } from '@/components/brand/ServiceIcon';
import { phoneText } from '@/utils/format';

export const useWhenText = () => {
  const { t, formatDateTime } = useI18n();
  return (b: Booking) => (b.timing === 'scheduled' && b.scheduledFor ? formatDateTime(b.scheduledFor) : t('booking.asap'));
};

export function BookingRow({ booking: b, to, aside }: { booking: Booking; to: string; aside?: ReactNode }) {
  const { serviceName, areaName, formatDateTime, money } = useI18n();
  return (
    <Link to={to} className="flex items-center gap-3.5 px-4 py-3.5 transition-colors hover:bg-ground">
      <ServiceIcon category={b.serviceCategory} className="shrink-0 text-blue" />
      <span className="min-w-0 flex-1">
        <span className="block leading-snug font-semibold">{serviceName(b.serviceId, b.serviceName)}</span>
        <span className="block text-sm text-muted">{areaName(b.location.areaId)}, {formatDateTime(b.createdAt)}</span>
      </span>
      <span className="flex shrink-0 flex-col items-end gap-1">{aside ?? <><StatusBadge status={b.status} /><span className="tnum text-sm font-semibold">{money(b.price.total)}</span></>}</span>
      <ChevronRight size={18} className="shrink-0 text-muted rtl:rotate-180" aria-hidden />
    </Link>
  );
}

export function BookingFacts({ booking: b, showContact }: { booking: Booking; showContact?: boolean }) {
  const { t, areaName, bookingProblem } = useI18n();
  const whenText = useWhenText();
  return (
    <Facts rows={[
      [t('booking.fact.id'), <span dir="ltr" className="tnum inline-block" key="id">{b.id}</span>],
      [t('booking.fact.vehicle'), `${b.vehicle.make} ${b.vehicle.model}`],
      [t('booking.fact.registration'), <Plate key="p" reg={b.vehicle.registration} />],
      showContact && [t('booking.fact.customer'), b.contact.name],
      showContact && [t('booking.fact.mobile'), <span key="m" dir="ltr" className="inline-block">{phoneText(b.contact.phone)}</span>],
      [t('booking.fact.location'), [b.location.address, b.location.landmark, areaName(b.location.areaId)].filter(Boolean).join(', ')],
      [t('booking.fact.when'), whenText(b)],
      [t('booking.fact.problem'), bookingProblem(b.problem)],
    ]} />
  );
}

export function Timeline({ booking }: { booking: Booking }) {
  const { statusLabel, formatTime, timelineBy, timelineNote } = useI18n();
  return (
    <ol className="space-y-0">
      {booking.timeline.map((entry, i) => {
        const note = timelineNote(entry.note);
        return (
          <li key={i} className="relative flex gap-4 pb-5 last:pb-0">
            {i < booking.timeline.length - 1 && <span aria-hidden className="absolute top-4 start-[5px] h-full w-0.5 bg-line" />}
            <span aria-hidden className={`relative mt-1.5 size-3 shrink-0 rounded-full ${entry.status === 'cancelled' ? 'bg-red' : i === booking.timeline.length - 1 ? 'bg-yellow ring-2 ring-navy' : 'bg-navy'}`} />
            <div className="min-w-0 flex-1 text-[15px]">
              <p className="flex justify-between gap-3"><b>{statusLabel(entry.status)}</b><time className="tnum shrink-0 text-sm text-muted" dateTime={entry.at}>{formatTime(entry.at)}</time></p>
              <p className="text-sm text-muted">{timelineBy(entry.by)}{note ? `. ${note}` : ''}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
