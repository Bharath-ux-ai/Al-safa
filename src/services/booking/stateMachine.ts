import type { Booking, BookingStatus } from '@/types';
import { BOOKING_FLOW } from '@/constants';

/** Every booking rule lives here. Screens ask; they never decide. */

export const isActive = (b: Pick<Booking, 'status'>) => b.status !== 'completed' && b.status !== 'cancelled';
export const isOnJob = (b: Pick<Booking, 'status'>) =>
  b.status === 'on_the_way' || b.status === 'arrived' || b.status === 'in_progress';

export const nextTechnicianStep: Partial<Record<BookingStatus, { status: BookingStatus; action: string }>> = {
  assigned: { status: 'accepted', action: 'Accept job' },
  accepted: { status: 'on_the_way', action: 'Start driving' },
  on_the_way: { status: 'arrived', action: 'Mark as arrived' },
  arrived: { status: 'in_progress', action: 'Start service' },
  in_progress: { status: 'completed', action: 'Complete service' },
};

export const canTechnicianMove = (from: BookingStatus, to: BookingStatus) => nextTechnicianStep[from]?.status === to;

/** Dispatch can move a booking forward to any later step once it has a technician. */
export function adminStatusOptions(b: Pick<Booking, 'status' | 'technicianId'>): BookingStatus[] {
  if (!isActive(b) || !b.technicianId) return [];
  return BOOKING_FLOW.slice(BOOKING_FLOW.indexOf(b.status) + 1).filter((s) => s !== 'assigned');
}

export const canAssign = (b: Pick<Booking, 'status'>) =>
  b.status === 'pending' || b.status === 'assigned' || b.status === 'accepted';
export const canCustomerCancel = (b: Pick<Booking, 'status'>) =>
  b.status === 'pending' || b.status === 'assigned' || b.status === 'accepted' || b.status === 'on_the_way';
export const canPay = (b: Pick<Booking, 'status' | 'paymentStatus'>) =>
  b.status === 'completed' && b.paymentStatus === 'unpaid';

export const statusTime = (b: Pick<Booking, 'timeline'>, status: BookingStatus) =>
  b.timeline.findLast((t) => t.status === status)?.at;
