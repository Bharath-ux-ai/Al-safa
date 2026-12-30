import type { Booking, Transaction } from '@/types';
import { formatDay } from '@/utils/format';
import { startOfDay } from './technician';

export const isRevenue = (t: Transaction) => t.status === 'success';
export const revenueOf = (list: Transaction[]) => list.filter(isRevenue).reduce((s, t) => s + t.amount, 0);

export function revenueByDay(transactions: Transaction[], days: number, fmtDay: (ms: number) => string = formatDay) {
  return Array.from({ length: days }, (_, i) => {
    const from = startOfDay(days - 1 - i); const to = startOfDay(days - 2 - i);
    return { label: fmtDay(from), value: revenueOf(transactions.filter((t) => { const at = Date.parse(t.updatedAt); return at >= from && at < to; })) };
  });
}

export function countBy(bookings: Booking[], key: (b: Booking) => string) {
  const map = new Map<string, number>();
  for (const b of bookings) map.set(key(b), (map.get(key(b)) ?? 0) + 1);
  return [...map].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
}

const csvCell = (v: string | number) => { const s = String(v); return /[",\n]/.test(s) || /^[=+\-@]/.test(s) ? `"${/^[=+\-@]/.test(s) ? "'" : ''}${s.replaceAll('"', '""')}"` : s; };
export const toCsv = (rows: Array<Array<string | number>>) => rows.map((r) => r.map(csvCell).join(',')).join('\n');
