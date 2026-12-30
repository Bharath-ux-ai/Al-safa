import type { Booking } from '@/types';
import { statusTime } from './booking/stateMachine';

/** Technician figures shared by the technician app and the admin panel. */

export const completedAt = (b: Booking) => statusTime(b, 'completed') ?? b.createdAt;

export function startOfDay(daysAgo = 0) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - daysAgo);
  return d.getTime();
}

export function technicianStats(jobs: Booking[]) {
  const done = jobs.filter((b) => b.status === 'completed');
  const since = (from: number) => done.filter((b) => Date.parse(completedAt(b)) >= from).reduce((sum, b) => sum + (b.payout ?? 0), 0);
  const responses = done.flatMap((b) => {
    const [a, z] = [statusTime(b, 'assigned'), statusTime(b, 'arrived')];
    return a && z ? [(Date.parse(z) - Date.parse(a)) / 60_000] : [];
  });
  return {
    completed: done.length,
    completedToday: done.filter((b) => Date.parse(completedAt(b)) >= startOfDay()).length,
    today: since(startOfDay()), week: since(startOfDay(6)), month: since(startOfDay(29)),
    averageArrival: responses.length ? Math.round(responses.reduce((a, b) => a + b, 0) / responses.length) : null,
  };
}
