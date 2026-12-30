import type { Booking } from '@/types';
import { areaById } from '@/data/areas';
import { Avatar, Plate, StatusBadge } from '@/components/ui';
import { RoadProgress } from '@/components/brand/RoadProgress';
import { TrackingMap } from '@/components/maps/TrackingMap';
import { useI18n } from '@/context/LanguageContext';
import { useTechnician } from '@/hooks/data';
import { useNow } from '@/hooks/useNow';
import { trackingSnapshot } from '@/services/tracking/simulatedTracking';
import { CallButton } from './CallButton';

/** Map, arrival time and technician for one booking. Same view for customer and admin. */
export function TrackingView({ booking, viewer = 'customer', flush }: { booking: Booking; viewer?: 'customer' | 'admin'; flush?: boolean }) {
  const { data: tech } = useTechnician(booking.technicianId);
  const now = useNow(booking.status === 'on_the_way');
  const { t, statusCustomerLine, serviceName, areaName, formatTime } = useI18n();
  const base = tech ? areaById(tech.areaId) : undefined;
  const snap = base ? trackingSnapshot(booking, base, now) : null;
  const showRoute = tech && booking.status !== 'pending' && booking.status !== 'cancelled';
  return (
    <div className="@container">
      <TrackingMap mapKey={booking.id} progress={snap?.progress ?? 0} technician={showRoute ? tech.name.split(' ')[0] : undefined} viewer={viewer} className={`h-72 @xl:h-96 ${flush ? '' : 'rounded-xl border border-line'}`} />
      <div className={`space-y-4 pt-4 ${flush ? 'px-4' : ''}`}>
        <div className="flex items-start justify-between gap-4">
          <div aria-live="polite">
            <p className="text-xl font-bold">
              {snap?.driving ? t('tracking.arrivingIn', { min: snap.minutesLeft }) : statusCustomerLine(booking.status)}
            </p>
            <p className="tnum mt-0.5 text-[15px] text-muted">
              {snap?.driving ? t('tracking.kmAway', { km: snap.kmLeft.toFixed(1), time: formatTime(now + snap.minutesLeft * 60_000) })
                : booking.status === 'accepted' && snap ? t('tracking.driveFrom', { min: snap.minutesLeft, area: areaName(tech!.areaId) })
                : t('tracking.serviceInArea', { service: serviceName(booking.serviceId, booking.serviceName), area: areaName(booking.location.areaId) })}
            </p>
          </div>
          <StatusBadge status={booking.status} />
        </div>
        <RoadProgress status={booking.status} />
        {showRoute && (
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-white p-4">
            <Avatar name={tech.name} />
            <div className="min-w-0 flex-1"><p className="font-semibold">{tech.name}</p><div className="mt-1"><Plate reg={tech.vanRegistration} commercial /></div></div>
            <CallButton name={tech.name} phone={tech.phone} label={t('tracking.callTech')} className="w-full @md:w-auto" />
          </div>
        )}
        {booking.status === 'on_the_way' && <p className="text-sm text-muted">{t('tracking.simulatedNote')}</p>}
      </div>
    </div>
  );
}
