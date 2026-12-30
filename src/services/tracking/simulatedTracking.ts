import type { Booking, GeoPoint } from '@/types';
import { SIMULATED_DRIVE_SECONDS } from '@/constants';
import { driveMinutes, roadKm } from '@/utils/geo';
import { statusTime } from '../booking/stateMachine';

export interface TrackingSnapshot {
  /** 0 at the technician's base, 1 at the customer. */
  progress: number;
  minutesLeft: number;
  kmLeft: number;
  driving: boolean;
}

/**
 * Derives position from the "on the way" timestamp, so every screen agrees and a refresh
 * changes nothing. Swap for a live location feed when a real GPS source exists.
 */
export function trackingSnapshot(booking: Booking, from: GeoPoint, now: number): TrackingSnapshot {
  const total = driveMinutes(from, booking.location);
  const km = roadKm(from, booking.location);
  const reached = booking.status === 'arrived' || booking.status === 'in_progress' || booking.status === 'completed';
  if (reached) return { progress: 1, minutesLeft: 0, kmLeft: 0, driving: false };
  const started = statusTime(booking, 'on_the_way');
  if (booking.status !== 'on_the_way' || !started) return { progress: 0, minutesLeft: total, kmLeft: km, driving: false };
  const progress = Math.min(0.97, Math.max(0, (now - Date.parse(started)) / 1000 / SIMULATED_DRIVE_SECONDS));
  return { progress, minutesLeft: Math.max(1, Math.ceil(total * (1 - progress))), kmLeft: Math.max(0.1, km * (1 - progress)), driving: true };
}
