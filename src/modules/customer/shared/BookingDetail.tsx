import { SearchX } from 'lucide-react';
import type { Booking } from '@/types';
import { Button, EmptyState, Panel, PaymentBadge, Skeleton, StatusBadge } from '@/components/ui';
import { BookingFacts, Timeline } from '@/components/booking/BookingParts';
import { CancelBooking, useCustomerCancelReasons } from '@/components/booking/CancelBooking';
import { PriceBreakdown } from '@/components/booking/PriceBreakdown';
import { TransactionFacts } from '@/components/booking/PaymentPanel';
import { useCurrentUser } from '@/context/AuthContext';
import { useI18n } from '@/context/LanguageContext';
import { useBooking, useTransactions } from '@/hooks/data';
import { canCustomerCancel, canPay, isActive } from '@/services/booking/stateMachine';

/** Loads a booking and makes sure it belongs to the signed-in customer. */
export function OwnBooking({ id, home, children }: { id?: string; home: string; children: (b: Booking) => React.ReactNode }) {
  const user = useCurrentUser('customer');
  const { data, loading } = useBooking(id);
  const { t } = useI18n();
  if (loading && !data) return <Skeleton />;
  if (!data || data.customerId !== user.id) return <Panel><EmptyState icon={SearchX} title={t('account.notFoundTitle')} text={t('account.notFoundText')} action={<Button to={home}>{t('account.seeBookings')}</Button>} /></Panel>;
  return children(data);
}

export function BookingDetail({ booking: b, trackTo, payTo }: { booking: Booking; trackTo: string; payTo: string }) {
  const user = useCurrentUser('customer');
  const { data: payments } = useTransactions({ bookingId: b.id });
  const { t, serviceName } = useI18n();
  const cancelReasons = useCustomerCancelReasons();
  return (
    <div className="grid items-start gap-5 @4xl:grid-cols-[1.4fr_1fr]">
      <div className="space-y-5">
        <Panel className="p-5">
          <div className="flex items-start justify-between gap-3"><h2 className="text-xl">{serviceName(b.serviceId, b.serviceName)}</h2><StatusBadge status={b.status} /></div>
          <BookingFacts booking={b} />
          <div className="mt-4 flex flex-wrap gap-2">
            {isActive(b) && <Button to={trackTo}>{t('account.trackBooking')}</Button>}
            {canPay(b) && <Button to={payTo} variant="accent">{t('account.payNow')}</Button>}
            {canCustomerCancel(b) && <CancelBooking booking={b} by={user.name} reasons={cancelReasons} />}
          </div>
        </Panel>
        {payments?.map((txn) => <Panel key={txn.id} title={t('account.payment')} className="[&>dl]:px-5"><TransactionFacts t={txn} /></Panel>)}
      </div>
      <div className="space-y-5">
        <Panel title={t('account.bill')} action={<PaymentBadge status={b.paymentStatus} />}><div className="p-5"><PriceBreakdown price={b.price} /></div></Panel>
        <Panel title={t('account.progress')}><div className="p-5"><Timeline booking={b} /></div></Panel>
      </div>
    </div>
  );
}
