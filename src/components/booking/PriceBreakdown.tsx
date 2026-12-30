import type { PriceQuote } from '@/types';
import { useI18n } from '@/context/LanguageContext';

export function PriceBreakdown({ price, totalLabel }: { price: PriceQuote; totalLabel?: string }) {
  const { t, money, priceLabel } = useI18n();
  return (
    <dl className="tnum space-y-2 text-[15px]">
      {[...price.lines, { label: 'GST', amount: price.gst }].map((l) => (
        <div key={l.label} className="flex justify-between gap-4">
          <dt className="text-muted">{priceLabel(l.label)}</dt>
          <dd className="font-medium">{money(l.amount)}</dd>
        </div>
      ))}
      <div className="flex justify-between gap-4 border-t border-line pt-3 text-lg font-bold">
        <dt>{totalLabel ?? t('price.total')}</dt>
        <dd>{money(price.total)}</dd>
      </div>
    </dl>
  );
}
