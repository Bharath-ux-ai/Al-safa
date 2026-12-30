import type { Booking, BookingStatus, NewBooking } from '@/types';
import { BOOKING_STATUS } from '@/constants';
import { calculateQuote, technicianPayout } from '../booking/pricing';
import { adminStatusOptions, canAssign, canTechnicianMove, isActive, isOnJob } from '../booking/stateMachine';
import type { BookingFilter, BookingService } from '../contracts';
import { ServiceError } from '../contracts';
import type { Database, MockDatabase } from './database';
import { findBooking, must, record } from './helpers';

function newBookingId(db: Database) {
  const d = new Date();
  const stamp = [d.getFullYear() % 100, d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('');
  let id: string;
  do id = `AS-${stamp}-${1000 + Math.floor(Math.random() * 9000)}`; while (db.bookings.some((b) => b.id === id));
  return id;
}

function quoteFor(db: Database, input: Pick<NewBooking, 'serviceId' | 'timing' | 'scheduledFor'>) {
  const service = must(db.services.find((s) => s.id === input.serviceId), 'Choose a service first.');
  const at = input.timing === 'scheduled' && input.scheduledFor ? new Date(input.scheduledFor) : new Date();
  return calculateQuote({ basePrice: service.basePrice, timing: input.timing, at, settings: db.settings });
}

function complete(db: Database, booking: Booking) {
  booking.payout = technicianPayout(booking.price, db.settings);
}

export class MockBookingService implements BookingService {
  constructor(private db: MockDatabase) {}

  list(filter: BookingFilter = {}) {
    return this.db.read((db) => db.bookings
      .filter((b) => (!filter.customerId || b.customerId === filter.customerId)
        && (!filter.technicianId || b.technicianId === filter.technicianId))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
  }

  get(id: string) { return this.db.read((db) => db.bookings.find((b) => b.id === id) ?? null); }

  quote(input: Pick<NewBooking, 'serviceId' | 'timing' | 'scheduledFor'>) {
    return this.db.read((db) => quoteFor(db, input));
  }

  create(input: NewBooking) {
    return this.db.write((db) => {
      if (!db.settings.acceptingBookings) throw new ServiceError('New bookings are paused right now. Please call us instead.');
      const service = must(db.services.find((s) => s.id === input.serviceId), 'Choose a service first.');
      if (!service.enabled) throw new ServiceError(`${service.name} is not available right now. Choose another service.`);
      const now = new Date().toISOString();
      const booking: Booking = {
        ...input, id: newBookingId(db), serviceName: service.name, serviceCategory: service.category,
        status: 'pending', declinedBy: [], price: quoteFor(db, input), paymentStatus: 'unpaid', createdAt: now,
        timeline: [{ status: 'pending', at: now, by: input.contact.name }],
      };
      db.bookings.unshift(booking);
      return booking;
    });
  }

  assign(id: string, technicianId: string) {
    return this.db.write((db) => {
      const booking = findBooking(db, id);
      if (!canAssign(booking)) throw new ServiceError('The technician can’t be changed once the drive has started.');
      const tech = must(db.technicians.find((t) => t.id === technicianId), 'Technician not found.');
      if (!tech.available) throw new ServiceError(`${tech.name} is offline.`);
      booking.technicianId = tech.id;
      record(booking, 'assigned', 'Dispatch', `Assigned to ${tech.name}`);
      return booking;
    });
  }

  private owned(db: Database, id: string, technicianId: string) {
    const booking = findBooking(db, id);
    if (booking.technicianId !== technicianId) throw new ServiceError('This job is no longer assigned to you.');
    return { booking, tech: must(db.technicians.find((t) => t.id === technicianId), 'Technician not found.') };
  }

  advance(id: string, technicianId: string, status: BookingStatus) {
    return this.db.write((db) => {
      const { booking, tech } = this.owned(db, id, technicianId);
      if (!canTechnicianMove(booking.status, status)) {
        throw new ServiceError(`A job that is ${BOOKING_STATUS[booking.status].label.toLowerCase()} can’t move to ${BOOKING_STATUS[status].label.toLowerCase()}.`);
      }
      if (status === 'on_the_way' && db.bookings.some((b) => b.id !== id && b.technicianId === technicianId && isOnJob(b))) {
        throw new ServiceError('Finish your current job before driving to the next one.');
      }
      record(booking, status, tech.name);
      if (status === 'completed') complete(db, booking);
      return booking;
    });
  }

  decline(id: string, technicianId: string, reason: string) {
    return this.db.write((db) => {
      const { booking, tech } = this.owned(db, id, technicianId);
      if (booking.status !== 'assigned') throw new ServiceError('Only a newly assigned job can be rejected.');
      booking.technicianId = undefined;
      booking.declinedBy.push(tech.id);
      record(booking, 'pending', tech.name, `Rejected: ${reason}`);
      return booking;
    });
  }

  setStatus(id: string, status: BookingStatus) {
    return this.db.write((db) => {
      const booking = findBooking(db, id);
      if (!adminStatusOptions(booking).includes(status)) throw new ServiceError('That status isn’t available for this booking.');
      record(booking, status, 'Dispatch', 'Updated by admin');
      if (status === 'completed') complete(db, booking);
      return booking;
    });
  }

  cancel(id: string, by: string, reason: string) {
    return this.db.write((db) => {
      const booking = findBooking(db, id);
      if (!isActive(booking)) throw new ServiceError('This booking is already closed.');
      record(booking, 'cancelled', by, reason);
      return booking;
    });
  }
}
