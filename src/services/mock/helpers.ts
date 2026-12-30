import type { Booking, BookingStatus, User } from '@/types';
import { ServiceError } from '../contracts';
import type { Database } from './database';

export const uid = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export function must<T>(value: T | undefined | null, message: string): T {
  if (value === undefined || value === null) throw new ServiceError(message);
  return value;
}

export const publicUser = ({ passwordHash: _omit, ...user }: Database['users'][number]): User => user;

export const findBooking = (db: Database, id: string) =>
  must(db.bookings.find((b) => b.id === id), 'That booking no longer exists.');

export function record(booking: Booking, status: BookingStatus, by: string, note?: string) {
  booking.status = status;
  booking.timeline.push({ status, by, at: new Date().toISOString(), ...(note ? { note } : {}) });
}
