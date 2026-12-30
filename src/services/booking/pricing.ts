import type { Booking, PriceQuote, Settings } from '@/types';

export const isNight = (at: Date) => at.getHours() >= 22 || at.getHours() < 6;

export function calculateQuote({ basePrice, timing, at, settings }: {
  basePrice: number; timing: Booking['timing']; at: Date;
  settings: Pick<Settings, 'priorityFee' | 'nightSurchargePct' | 'gstPct'>;
}): PriceQuote {
  const lines = [{ label: 'Service charge', amount: basePrice }];
  if (timing === 'immediate' && settings.priorityFee > 0) {
    lines.push({ label: 'Immediate dispatch', amount: settings.priorityFee });
  }
  if (isNight(at) && settings.nightSurchargePct > 0) {
    lines.push({ label: `Night charge (${settings.nightSurchargePct}%, 10 pm to 6 am)`, amount: Math.round((basePrice * settings.nightSurchargePct) / 100) });
  }
  const subtotal = lines.reduce((sum, l) => sum + l.amount, 0);
  const gst = Math.round((subtotal * settings.gstPct) / 100);
  return { lines, subtotal, gst, total: subtotal + gst };
}

export const technicianPayout = (price: PriceQuote, settings: Pick<Settings, 'payoutPct'>) =>
  Math.round((price.subtotal * settings.payoutPct) / 100);
