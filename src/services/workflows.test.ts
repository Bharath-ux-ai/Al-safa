import { beforeEach, describe, expect, it } from 'vitest';
import type { NewBooking } from '@/types';
import { DEMO_ACCOUNTS, DEMO_OTP, DEMO_PASSWORD } from '@/constants';
import type { Services } from './contracts';
import { createMockServices } from './mock';
import { memoryStorage, type StorageAdapter } from './mock/storage';
import { calculateQuote } from './booking/pricing';
import { trackingSnapshot } from './tracking/simulatedTracking';
import { SIMULATED_DRIVE_SECONDS } from '@/constants';

let storage: StorageAdapter;
let s: Services;
beforeEach(() => { storage = memoryStorage(); s = createMockServices(storage, 0); });

const input = (customerId: string): NewBooking => ({
  customerId, contact: { name: 'Test Driver', phone: '9845012345', email: 't@example.com' },
  serviceId: 'svc-general', timing: 'immediate', problem: 'Warning light',
  vehicle: { type: 'sedan', make: 'Honda', model: 'City', registration: 'KA01AB1234', fuel: 'petrol' },
  location: { areaId: 'hsr', address: '27th Main', lat: 12.9116, lng: 77.6389 },
});

describe('interconnected workflows', () => {
  it('A: register, log in, book, and the booking reaches admin', async () => {
    const user = await s.auth.register({ name: 'New Person', email: 'new@example.com', phone: '9845012345', password: 'secret12' });
    await s.auth.logout('customer');
    expect(await s.auth.currentUser('customer')).toBeNull();
    await s.auth.login({ email: 'NEW@example.com', password: 'secret12', role: 'customer' });
    const booking = await s.bookings.create(input(user.id));
    expect(booking.id).toMatch(/^AS-\d{6}-\d{4}$/);
    expect((await s.bookings.list())[0]?.id).toBe(booking.id);
  });

  it('B to E: assign, accept, complete, pay, and it survives a reload', async () => {
    const b = await s.bookings.create(input('cus-1'));
    await s.bookings.assign(b.id, 'tec-1');
    expect((await s.bookings.list({ technicianId: 'tec-1' })).some((x) => x.id === b.id)).toBe(true);
    expect((await s.bookings.list({ technicianId: 'tec-2' })).some((x) => x.id === b.id)).toBe(false);
    for (const status of ['accepted', 'on_the_way', 'arrived', 'in_progress', 'completed'] as const) {
      await s.bookings.advance(b.id, 'tec-1', status);
      expect((await s.bookings.get(b.id))?.status).toBe(status);
    }
    const failed = await s.payments.pay({ bookingId: b.id, method: 'upi', instrument: 'x', simulate: 'failure' });
    expect(failed.status).toBe('failed');
    expect((await s.bookings.get(b.id))?.paymentStatus).toBe('unpaid');
    const paid = await s.payments.pay({ bookingId: b.id, method: 'upi', instrument: 'x', simulate: 'success' });

    const reloaded = createMockServices(storage, 0);
    expect((await reloaded.bookings.get(b.id))?.paymentStatus).toBe('paid');
    expect((await reloaded.payments.list({ customerId: 'cus-1' }))[0]?.id).toBe(paid.id);
    expect((await reloaded.payments.list()).filter((t) => t.bookingId === b.id)).toHaveLength(2);
    await expect(s.payments.pay({ bookingId: b.id, method: 'upi', instrument: 'x', simulate: 'success' })).rejects.toThrow('no payment due');
  });

  it('cash stays pending until the technician confirms it', async () => {
    const b = await s.bookings.create(input('cus-1'));
    await s.bookings.assign(b.id, 'tec-1');
    await s.bookings.setStatus(b.id, 'completed');
    expect((await s.payments.pay({ bookingId: b.id, method: 'cash', instrument: 'Cash', simulate: 'success' })).status).toBe('pending');
    await s.payments.confirmCash(b.id);
    expect((await s.bookings.get(b.id))?.paymentStatus).toBe('paid');
  });
});

describe('rules', () => {
  it('blocks skipped steps, other technicians and offline technicians', async () => {
    const b = await s.bookings.create(input('cus-1'));
    await expect(s.bookings.assign(b.id, 'tec-5')).rejects.toThrow('offline');
    await s.bookings.assign(b.id, 'tec-1');
    await expect(s.bookings.advance(b.id, 'tec-1', 'completed')).rejects.toThrow();
    await expect(s.bookings.advance(b.id, 'tec-2', 'accepted')).rejects.toThrow('no longer assigned');
  });

  it('returns a rejected job to dispatch', async () => {
    const b = await s.bookings.create(input('cus-1'));
    await s.bookings.assign(b.id, 'tec-1');
    const back = await s.bookings.decline(b.id, 'tec-1', 'Too far');
    expect(back).toMatchObject({ status: 'pending', declinedBy: ['tec-1'] });
    expect(back.technicianId).toBeUndefined();
  });

  it('allows only one drive at a time', async () => {
    const [a, b] = [await s.bookings.create(input('cus-1')), await s.bookings.create(input('cus-2'))];
    for (const x of [a, b]) { await s.bookings.assign(x.id, 'tec-1'); await s.bookings.advance(x.id, 'tec-1', 'accepted'); }
    await s.bookings.advance(a.id, 'tec-1', 'on_the_way');
    await expect(s.bookings.advance(b.id, 'tec-1', 'on_the_way')).rejects.toThrow('Finish your current job');
  });

  it('respects disabled services and paused bookings', async () => {
    await s.catalog.setEnabled('svc-general', false);
    await expect(s.bookings.create(input('cus-1'))).rejects.toThrow('not available');
    await s.catalog.setEnabled('svc-general', true);
    await s.settings.update({ acceptingBookings: false });
    await expect(s.bookings.create(input('cus-1'))).rejects.toThrow('paused');
  });

  it('checks role, password, duplicate email and OTP', async () => {
    const { email } = DEMO_ACCOUNTS.customer;
    await expect(s.auth.login({ email, password: 'nope', role: 'customer' })).rejects.toThrow('incorrect');
    await expect(s.auth.login({ email, password: DEMO_PASSWORD, role: 'admin' })).rejects.toThrow('customer account');
    await expect(s.auth.register({ name: 'x', email, phone: '9', password: 'x' })).rejects.toThrow('already exists');
    await expect(s.auth.verifyOtp('cus-1', '000000')).rejects.toThrow();
    await expect(s.auth.verifyOtp('cus-1', DEMO_OTP)).resolves.toMatchObject({ phoneVerified: true });
  });

  it('prices day, night and scheduled jobs', () => {
    const settings = { priorityFee: 150, nightSurchargePct: 20, gstPct: 18 };
    expect(calculateQuote({ basePrice: 500, timing: 'immediate', at: new Date(2026, 0, 1, 12), settings }).total).toBe(767);
    expect(calculateQuote({ basePrice: 500, timing: 'scheduled', at: new Date(2026, 0, 1, 23), settings }).total).toBe(708);
  });

  it('tracking moves with time and ends on arrival', async () => {
    const b = await s.bookings.create(input('cus-1'));
    await s.bookings.assign(b.id, 'tec-1');
    await s.bookings.advance(b.id, 'tec-1', 'accepted');
    const driving = await s.bookings.advance(b.id, 'tec-1', 'on_the_way');
    const base = { lat: 12.9352, lng: 77.6245 };
    const half = trackingSnapshot(driving, base, Date.now() + SIMULATED_DRIVE_SECONDS * 500);
    expect(half.progress).toBeCloseTo(0.5, 1);
    expect(trackingSnapshot(await s.bookings.advance(b.id, 'tec-1', 'arrived'), base, Date.now()).progress).toBe(1);
  });

  it('reset restores the seed and keeps demo sessions', async () => {
    await s.auth.login({ email: DEMO_ACCOUNTS.admin.email, password: DEMO_PASSWORD, role: 'admin' });
    const before = (await s.bookings.list()).length;
    await s.bookings.create(input('cus-1'));
    await s.demo.reset();
    expect((await s.bookings.list()).length).toBe(before);
    expect((await s.auth.currentUser('admin'))?.role).toBe('admin');
  });
});
