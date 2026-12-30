import { CircleCheck, Navigation } from 'lucide-react';
import { useNavigate, useParams } from 'react-router';
import { Button, EmptyState, Panel, Skeleton } from '@/components/ui';
import { BookingWizard } from '@/components/booking/BookingWizard';
import { BookingFacts, BookingRow } from '@/components/booking/BookingParts';
import { CancelBooking, useCustomerCancelReasons } from '@/components/booking/CancelBooking';
import { PaymentPanel } from '@/components/booking/PaymentPanel';
import { TrackingView } from '@/components/booking/TrackingView';
import { useCurrentUser } from '@/context/AuthContext';
import { useI18n } from '@/context/LanguageContext';
import { useBookings } from '@/hooks/data';
import { Screen } from '@/layouts/PhoneShell';
import { canCustomerCancel, canPay, isActive } from '@/services/booking/stateMachine';
import { BookingDetail, OwnBooking } from '../shared/BookingDetail';
import { BookingHistory } from '../shared/lists';

const HOME = '/app/bookings';

export function AppBook() {
  const navigate = useNavigate();
  const { t } = useI18n();
  return <Screen title={t('account.bookService')} back="/app/home"><BookingWizard onBooked={(b) => navigate(`/app/booked/${b.id}`, { replace: true })} /></Screen>;
}
export function AppBooked() {
  const { id } = useParams();
  const { t } = useI18n();
  return (
    <Screen><OwnBooking id={id} home={HOME}>{(b) => (
      <div className="animate-rise pt-6"><CircleCheck size={52} strokeWidth={1.75} className="text-green" aria-hidden /><h1 className="mt-3 text-[28px] font-extrabold tracking-[-0.03em]">{t('account.confirmedTitle')}</h1><p className="mt-1 mb-5 text-muted">{t('account.confirmedAppText')}</p>
        <Panel className="px-4"><BookingFacts booking={b} /></Panel>
        <div className="mt-5 grid gap-2.5"><Button size="lg" to={`/app/track/${b.id}`}>{t('account.trackBooking')}</Button><Button size="lg" variant="outline" to="/app/home">{t('account.backToHome')}</Button></div></div>
    )}</OwnBooking></Screen>
  );
}
export function AppActive() {
  const { data } = useBookings({ customerId: useCurrentUser('customer').id });
  const { t } = useI18n();
  const active = data?.filter(isActive);
  if (active?.length === 1) return <TrackScreenBody id={active[0]!.id} title={t('account.activeBooking')} />;
  return (
    <Screen title={t('account.activeBooking')}>
      {!active ? <Skeleton /> : active.length ? <Panel className="divide-y divide-line overflow-hidden">{active.map((b) => <BookingRow key={b.id} booking={b} to={`/app/track/${b.id}`} />)}</Panel>
        : <Panel><EmptyState icon={Navigation} title={t('account.nothingOnRoad')} text={t('account.nothingOnRoadText')} action={<Button to="/app/emergency">{t('app.getHelp')}</Button>} /></Panel>}
    </Screen>
  );
}
function TrackScreenBody({ id, title, back }: { id?: string; title: string; back?: string }) {
  const user = useCurrentUser('customer');
  const { t, money } = useI18n();
  const cancelReasons = useCustomerCancelReasons();
  return (
    <Screen title={title} back={back} bare><OwnBooking id={id} home={HOME}>{(b) => (
      <><TrackingView booking={b} flush />
        <div className="grid gap-2.5 p-4 pb-8">
          {canPay(b) && <Button size="lg" variant="accent" to={`/app/pay/${b.id}`}>{t('payment.payAmount', { amount: money(b.price.total) })}</Button>}
          <Button variant="outline" to={`${HOME}/${b.id}`}>{t('account.bookingDetails')}</Button>
          {canCustomerCancel(b) && <CancelBooking booking={b} by={user.name} reasons={cancelReasons} />}
        </div></>
    )}</OwnBooking></Screen>
  );
}
export function AppTrack() { const { id } = useParams(); const { t } = useI18n(); return <TrackScreenBody id={id} title={t('app.trackTitle')} back="/app/home" />; }
export function AppBookings() { const { t } = useI18n(); return <Screen title={t('account.bookings')}><BookingHistory base={HOME} bookTo="/app/book" /></Screen>; }
export function AppBookingDetail() {
  const { id } = useParams();
  const { t } = useI18n();
  return <Screen title={t('account.bookingDetails')} back={HOME}><OwnBooking id={id} home={HOME}>{(b) => <BookingDetail booking={b} trackTo={`/app/track/${b.id}`} payTo={`/app/pay/${b.id}`} />}</OwnBooking></Screen>;
}
export function AppPay() {
  const { id } = useParams();
  const { t } = useI18n();
  return <Screen title={t('account.payment')} back={`${HOME}/${id}`}><OwnBooking id={id} home={HOME}>{(b) => <PaymentPanel booking={b} doneTo={`${HOME}/${b.id}`} doneLabel={t('account.bookingDetails')} />}</OwnBooking></Screen>;
}
