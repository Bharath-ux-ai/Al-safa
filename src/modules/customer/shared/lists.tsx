import { useState } from 'react';
import { ClipboardList, Receipt } from 'lucide-react';
import type { Transaction } from '@/types';
import { Button, EmptyState, Modal, Panel, Skeleton, Tabs, TransactionBadge } from '@/components/ui';
import { BookingRow } from '@/components/booking/BookingParts';
import { TransactionFacts } from '@/components/booking/PaymentPanel';
import { useCurrentUser } from '@/context/AuthContext';
import { useI18n } from '@/context/LanguageContext';
import { useBookings, useTransactions } from '@/hooks/data';
import type { MessageKey } from '@/i18n/locales/en';
import { isActive } from '@/services/booking/stateMachine';

type Filter = 'all' | 'active' | 'completed' | 'cancelled';

const emptyTitleKey: Record<Filter, MessageKey> = {
  all: 'account.emptyAll',
  active: 'account.emptyActive',
  completed: 'account.emptyCompleted',
  cancelled: 'account.emptyCancelled',
};

export function BookingHistory({ base, bookTo }: { base: string; bookTo: string }) {
  const { data } = useBookings({ customerId: useCurrentUser('customer').id });
  const [filter, setFilter] = useState<Filter>('all');
  const { t } = useI18n();
  if (!data) return <Skeleton />;
  const match = (f: Filter) => data.filter((b) => f === 'all' || (f === 'active' ? isActive(b) : b.status === f));
  const rows = match(filter);
  return (
    <div className="space-y-4">
      <Tabs label={t('account.filterAria')} value={filter} onChange={setFilter} items={(['all', 'active', 'completed', 'cancelled'] as const).map((f) => ({ value: f, label: t(`account.filter.${f}` as MessageKey), count: match(f).length }))} />
      <Panel className="divide-y divide-line overflow-hidden">
        {rows.length ? rows.map((b) => <BookingRow key={b.id} booking={b} to={`${base}/${b.id}`} />)
          : <EmptyState icon={ClipboardList} title={t(emptyTitleKey[filter])} text={t('account.emptyBookingsText')} action={<Button to={bookTo}>{t('account.bookService')}</Button>} />}
      </Panel>
    </div>
  );
}

export function PaymentHistory() {
  const { data } = useTransactions({ customerId: useCurrentUser('customer').id });
  const [open, setOpen] = useState<Transaction | null>(null);
  const { t, money, paymentMethodLabel, formatDateTime } = useI18n();
  if (!data) return <Skeleton />;
  return (
    <Panel className="divide-y divide-line overflow-hidden">
      {data.length === 0 && <EmptyState icon={Receipt} title={t('account.noPayments')} text={t('account.noPaymentsText')} />}
      {data.map((txn) => (
        <button key={txn.id} type="button" onClick={() => setOpen(txn)} className="flex w-full items-center gap-4 px-4 py-3.5 text-start hover:bg-ground">
          <Receipt size={22} className="shrink-0 text-blue" aria-hidden />
          <span className="min-w-0 flex-1"><b className="tnum block">{money(txn.amount)}</b><span className="block truncate text-sm text-muted">{paymentMethodLabel(txn.method)}, {formatDateTime(txn.createdAt)}</span></span>
          <TransactionBadge status={txn.status} />
        </button>
      ))}
      <Modal open={!!open} onClose={() => setOpen(null)} title={t('account.paymentDetails')}>{open && <TransactionFacts t={open} />}</Modal>
    </Panel>
  );
}
