import { CircleCheck, Navigation } from 'lucide-react';
import { useParams } from 'react-router';
import { Button, EmptyState, LanguageSelect, Panel, Skeleton } from '@/components/ui';
import { VehicleArt } from '@/components/brand/VehicleArt';
import { BookingFacts, BookingRow } from '@/components/booking/BookingParts';
import { PaymentPanel } from '@/components/booking/PaymentPanel';
import { TrackingView } from '@/components/booking/TrackingView';
import { useCurrentUser } from '@/context/AuthContext';
import { useI18n } from '@/context/LanguageContext';
import { useBookings, useVehicles } from '@/hooks/data';
import { canPay, isActive } from '@/services/booking/stateMachine';
import { firstName } from '@/utils/format';
import { BookingDetail, OwnBooking } from '../shared/BookingDetail';
import { BookingHistory, PaymentHistory } from '../shared/lists';
import { ProfileForm } from '../shared/ProfileForm';
import { VehicleManager } from '../shared/VehicleManager';

const BASE = '/account/bookings';
const Page = ({ title, children }: { title: string; children: React.ReactNode }) => <><h1 className="mb-6 text-3xl font-extrabold tracking-[-0.03em]">{title}</h1>{children}</>;

export function AccountHome() {
  const user = useCurrentUser('customer');
  const { data: bookings } = useBookings({ customerId: user.id });
  const { data: vehicles } = useVehicles(user.id);
  const { t, money, serviceName } = useI18n();
  if (!bookings || !vehicles) return <Skeleton />;
  const active = bookings.find(isActive);
  const due = bookings.find(canPay);
  return (
    <Page title={t('account.hello', { name: firstName(user.name) })}>
      <div className="space-y-6">
        {due && <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-yellow p-5"><p className="text-lg font-semibold">{t('account.dueBanner', { amount: money(due.price.total), service: serviceName(due.serviceId, due.serviceName).toLowerCase() })}</p><Button to={`${BASE}/${due.id}/pay`} className="bg-navy hover:bg-navy-800">{t('account.payNow')}</Button></div>}
        {active ? <Panel title={t('account.activeBooking')} action={<Button to={`${BASE}/${active.id}`} size="sm" variant="outline">{t('account.details')}</Button>}><div className="p-5"><TrackingView booking={active} /></div></Panel>
          : <Panel className="flex flex-wrap items-center justify-between gap-5 p-6"><div><h2 className="text-xl">{t('account.needHelpTitle')}</h2><p className="mt-1 text-muted">{t('account.needHelpText')}</p></div><Button to="/book" size="lg">{t('account.bookService')}</Button></Panel>}
        <div className="grid items-start gap-6 @3xl:grid-cols-[1.3fr_1fr]">
          <Panel title={t('account.recentBookings')} action={<Button to={BASE} size="sm" variant="ghost">{t('account.seeAll')}</Button>} className="overflow-hidden"><div className="divide-y divide-line">{bookings.slice(0, 4).map((b) => <BookingRow key={b.id} booking={b} to={`${BASE}/${b.id}`} />)}{!bookings.length && <p className="p-5 text-muted">{t('account.noBookingsYet')}</p>}</div></Panel>
          <Panel title={t('account.vehicles')} action={<Button to="/account/vehicles" size="sm" variant="ghost">{t('account.manage')}</Button>}><ul className="divide-y divide-line px-5">{vehicles.map((v) => <li key={v.id} className="flex items-center gap-4 py-3.5"><VehicleArt type={v.type} className="h-9" /><b>{v.make} {v.model}</b></li>)}{!vehicles.length && <li className="py-5 text-muted">{t('account.noVehiclesSaved')}</li>}</ul></Panel>
        </div>
      </div>
    </Page>
  );
}
export function AccountActive() {
  const { data } = useBookings({ customerId: useCurrentUser('customer').id });
  const { t } = useI18n();
  if (!data) return <Skeleton />;
  const active = data.filter(isActive);
  return (
    <Page title={t('account.activeBooking')}>
      {active.length ? <div className="space-y-6">{active.map((b) => <Panel key={b.id} className="p-5"><TrackingView booking={b} /><Button to={`${BASE}/${b.id}`} variant="outline" className="mt-4">{t('account.bookingDetails')}</Button></Panel>)}</div>
        : <Panel><EmptyState icon={Navigation} title={t('account.nothingOnRoad')} text={t('account.nothingOnRoadText')} action={<Button to="/book">{t('account.bookService')}</Button>} /></Panel>}
    </Page>
  );
}
export function AccountBookings() { const { t } = useI18n(); return <Page title={t('account.bookings')}><BookingHistory base={BASE} bookTo="/book" /></Page>; }
export function AccountVehicles() { const { t } = useI18n(); return <Page title={t('account.vehicles')}><VehicleManager /></Page>; }
export function AccountPayments() { const { t } = useI18n(); return <Page title={t('account.payments')}><PaymentHistory /></Page>; }
export function AccountProfile() {
  const { t } = useI18n();
  return (
    <Page title={t('account.profile')}>
      <div className="max-w-lg space-y-6">
        <Panel className="p-6"><ProfileForm /></Panel>
        <Panel title={t('lang.label')}><div className="p-6"><LanguageSelect className="w-full" /></div></Panel>
      </div>
    </Page>
  );
}

export function AccountBookingDetail() {
  const { id } = useParams();
  const { t } = useI18n();
  return <Page title={t('account.bookingDetails')}><OwnBooking id={id} home={BASE}>{(b) => <BookingDetail booking={b} trackTo={`${BASE}/${b.id}/track`} payTo={`${BASE}/${b.id}/pay`} />}</OwnBooking></Page>;
}
export function AccountTracking() {
  const { id } = useParams();
  const { t } = useI18n();
  return <Page title={t('account.trackTechnician')}><OwnBooking id={id} home={BASE}>{(b) => <><TrackingView booking={b} /><div className="mt-5 flex gap-2">{canPay(b) && <Button variant="accent" to={`${BASE}/${b.id}/pay`}>{t('account.payNow')}</Button>}<Button variant="outline" to={`${BASE}/${b.id}`}>{t('account.bookingDetails')}</Button></div></>}</OwnBooking></Page>;
}
export function AccountPay() {
  const { id } = useParams();
  const { t } = useI18n();
  return <Page title={t('account.payForService')}><OwnBooking id={id} home={BASE}>{(b) => <Panel className="max-w-lg p-6"><PaymentPanel booking={b} doneTo={`${BASE}/${b.id}`} doneLabel={t('account.bookingDetails')} /></Panel>}</OwnBooking></Page>;
}
export function AccountConfirmed() {
  const { id } = useParams();
  const { t } = useI18n();
  return (
    <OwnBooking id={id} home={BASE}>{(b) => (
      <Panel className="max-w-xl p-6 sm:p-8">
        <CircleCheck size={48} strokeWidth={1.75} className="text-green" aria-hidden />
        <h1 className="mt-3 text-3xl font-extrabold tracking-[-0.03em]">{t('account.confirmedTitle')}</h1>
        <p className="mt-1 mb-5 text-muted">{t('account.confirmedWebText')}</p>
        <BookingFacts booking={b} />
        <div className="mt-6 flex flex-wrap gap-2"><Button to={`${BASE}/${b.id}/track`} size="lg">{t('account.trackBooking')}</Button><Button to="/account" size="lg" variant="outline">{t('account.goToAccount')}</Button></div>
      </Panel>)}</OwnBooking>
  );
}
