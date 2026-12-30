import type { Transaction } from '@/types';
import { canPay } from '../booking/stateMachine';
import type { PaymentInput, PaymentService } from '../contracts';
import { ServiceError } from '../contracts';
import type { Database, MockDatabase } from './database';
import { findBooking, must } from './helpers';

function newTransactionId(db: Database) {
  let id: string;
  do id = `TXN${100000 + Math.floor(Math.random() * 900000)}`; while (db.transactions.some((t) => t.id === id));
  return id;
}

/** Simulated gateway. No money moves and no card or UPI credentials are accepted. */
export class MockPaymentService implements PaymentService {
  constructor(private db: MockDatabase) {}

  list(filter: { customerId?: string; bookingId?: string } = {}) {
    return this.db.read((db) => db.transactions
      .filter((t) => (!filter.customerId || t.customerId === filter.customerId)
        && (!filter.bookingId || t.bookingId === filter.bookingId))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
  }

  pay({ bookingId, method, instrument, simulate }: PaymentInput) {
    return this.db.write((db) => {
      const booking = findBooking(db, bookingId);
      if (!canPay(booking)) throw new ServiceError('This booking has no payment due.');
      const now = new Date().toISOString();
      const failed = method !== 'cash' && simulate === 'failure';
      const transaction: Transaction = {
        id: newTransactionId(db), bookingId, customerId: booking.customerId, customerName: booking.contact.name,
        amount: booking.price.total, method, instrument,
        status: method === 'cash' ? 'pending' : failed ? 'failed' : 'success',
        ...(failed ? { failureReason: 'Simulated bank decline' } : {}), createdAt: now, updatedAt: now,
      };
      db.transactions.unshift(transaction);
      if (method === 'cash') booking.paymentStatus = 'cash_due';
      else if (!failed) booking.paymentStatus = 'paid';
      return transaction;
    });
  }

  confirmCash(bookingId: string) {
    return this.db.write((db) => {
      const booking = findBooking(db, bookingId);
      const transaction = must(db.transactions.find((t) => t.bookingId === bookingId && t.status === 'pending'), 'No cash payment is waiting on this booking.');
      transaction.status = 'success';
      transaction.updatedAt = new Date().toISOString();
      booking.paymentStatus = 'paid';
      return transaction;
    });
  }

  refund(transactionId: string) {
    return this.db.write((db) => {
      const transaction = must(db.transactions.find((t) => t.id === transactionId), 'Transaction not found.');
      if (transaction.status !== 'success') throw new ServiceError('Only a successful payment can be refunded.');
      transaction.status = 'refunded';
      transaction.updatedAt = new Date().toISOString();
      findBooking(db, transaction.bookingId).paymentStatus = 'refunded';
      return transaction;
    });
  }
}
