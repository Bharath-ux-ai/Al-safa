import { useState } from 'react';
import { Banknote, CircleCheck, CircleX, CreditCard, Smartphone, type LucideIcon } from 'lucide-react';
import type { Booking, PaymentMethod, Transaction } from '@/types';
import { Button, ChoiceCard, Facts, PrototypeNote, Select, TransactionBadge } from '@/components/ui';
import { useI18n } from '@/context/LanguageContext';
import { useAction } from '@/hooks/useAction';
import type { MessageKey } from '@/i18n/locales/en';
import { services } from '@/services';
import { PriceBreakdown } from './PriceBreakdown';

const methodDefs: ReadonlyArray<readonly [PaymentMethod, LucideIcon, MessageKey, MessageKey]> = [
  ['upi', Smartphone, 'payment.upiTitle', 'payment.upiNote'],
  ['card', CreditCard, 'payment.cardTitle', 'payment.cardNote'],
  ['cash', Banknote, 'payment.cashTitle', 'payment.cashNote'],
];
const rawInstruments: Record<'upi' | 'card', string[]> = {
  upi: ['Demo UPI app (ananya@demo-upi)', 'Second demo UPI app (safe@demo-upi)'],
  card: ['Demo credit card ending 0000', 'Demo debit card ending 0001'],
};

export function TransactionFacts({ t: txn }: { t: Transaction }) {
  const { t, money, paymentMethodLabel, instrument, failureReason, formatDateTime } = useI18n();
  const reason = failureReason(txn.failureReason);
  return (
    <Facts rows={[
      [t('payment.txnId'), <span dir="ltr" className="tnum inline-block" key="t">{txn.id}</span>],
      [t('payment.booking'), <span dir="ltr" className="tnum inline-block" key="b">{txn.bookingId}</span>],
      [t('payment.customer'), txn.customerName],
      [t('payment.amount'), money(txn.amount)],
      [t('payment.method'), paymentMethodLabel(txn.method)],
      [t('payment.paidWith'), instrument(txn.instrument)],
      [t('payment.status'), <TransactionBadge key="s" status={txn.status} />],
      reason ? [t('payment.reason'), reason] : false,
      [t('payment.started'), formatDateTime(txn.createdAt)],
      [t('payment.lastUpdated'), formatDateTime(txn.updatedAt)],
    ]} />
  );
}

export function PaymentPanel({ booking, doneTo, doneLabel }: { booking: Booking; doneTo: string; doneLabel: string }) {
  const [method, setMethod] = useState<PaymentMethod>('upi');
  const [instrumentIdx, setInstrumentIdx] = useState(0);
  const [simulate, setSimulate] = useState<'success' | 'failure'>('success');
  const [result, setResult] = useState<Transaction | null>(null);
  const { busy, run } = useAction();
  const { t, money, instrument } = useI18n();
  const online = method !== 'cash';

  const pay = async () => {
    const txn = await run(async () => {
      if (online) await new Promise((r) => setTimeout(r, 1100));
      return services.payments.pay({ bookingId: booking.id, method, simulate, instrument: online ? rawInstruments[method][instrumentIdx]! : 'Cash to technician' });
    });
    if (txn) setResult(txn);
  };

  if (result) {
    const ok = result.status !== 'failed';
    const Icon = ok ? CircleCheck : CircleX;
    return (
      <div className="animate-rise" role="status">
        <Icon size={48} strokeWidth={1.75} className={ok ? 'text-green' : 'text-red'} aria-hidden />
        <h2 className="mt-3 text-2xl">{result.status === 'pending' ? t('payment.pendingTitle', { amount: money(result.amount) }) : ok ? t('payment.paidTitle', { amount: money(result.amount) }) : t('payment.failedTitle')}</h2>
        <p className="mt-1 text-muted">{result.status === 'pending' ? t('payment.pendingText') : ok ? t('payment.paidText') : t('payment.failedText')}</p>
        <div className="my-5 rounded-xl border border-line px-4"><TransactionFacts t={result} /></div>
        {ok ? <Button to={doneTo} size="lg" className="w-full">{doneLabel}</Button>
          : <Button size="lg" className="w-full" onClick={() => { setResult(null); setSimulate('success'); }}>{t('payment.tryAgain')}</Button>}
      </div>
    );
  }

  return (
    <div className="@container space-y-6">
      <PrototypeNote>{t('payment.note')}</PrototypeNote>
      <PriceBreakdown price={booking.price} totalLabel={t('price.amountDue')} />
      <div role="radiogroup" aria-label={t('payment.methodAria')} className="grid gap-2.5">
        {methodDefs.map(([id, Icon, labelKey, noteKey]) => (
          <ChoiceCard key={id} selected={method === id} onSelect={() => { setMethod(id); setInstrumentIdx(0); }}>
            <span className="flex items-center gap-3"><Icon size={22} className="text-blue" aria-hidden /><span><b className="block leading-tight">{t(labelKey)}</b><span className="text-sm text-muted">{t(noteKey)}</span></span></span>
          </ChoiceCard>
        ))}
      </div>
      {online && (
        <div className="grid gap-4 @lg:grid-cols-2">
          <Select label={method === 'upi' ? t('payment.upiApp') : t('payment.card')} value={instrumentIdx} onChange={(e) => setInstrumentIdx(Number(e.target.value))} options={rawInstruments[method].map((raw, i) => ({ value: String(i), label: instrument(raw) }))} />
          <Select label={t('payment.resultToSimulate')} value={simulate} onChange={(e) => setSimulate(e.target.value as typeof simulate)} options={[{ value: 'success', label: t('payment.succeeds') }, { value: 'failure', label: t('payment.fails') }]} />
        </div>
      )}
      <Button size="lg" variant="accent" className="w-full" loading={busy} onClick={pay}>{busy ? t('payment.processing') : online ? t('payment.payAmount', { amount: money(booking.price.total) }) : t('payment.payCash')}</Button>
    </div>
  );
}
