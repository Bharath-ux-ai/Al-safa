import { ClipboardList, House, Navigation, UserRound } from 'lucide-react';
import { Outlet, useLocation } from 'react-router';
import { PhoneShell, TabBar } from '@/layouts/PhoneShell';
import { useAuth } from '@/context/AuthContext';
import { useI18n } from '@/context/LanguageContext';
import { useBookings } from '@/hooks/data';
import { useStatusAlerts } from '@/hooks/useStatusAlerts';
import { isActive } from '@/services/booking/stateMachine';

function Tabs({ userId }: { userId: string }) {
  const { data } = useBookings({ customerId: userId });
  const { t } = useI18n();
  useStatusAlerts('customer', userId);
  return <TabBar items={[
    { to: '/app/home', label: t('app.tab.home'), icon: House },
    { to: '/app/active', label: t('app.tab.active'), icon: Navigation, badge: data?.filter(isActive).length },
    { to: '/app/bookings', label: t('app.tab.bookings'), icon: ClipboardList },
    { to: '/app/profile', label: t('app.tab.profile'), icon: UserRound },
  ]} />;
}
const withoutTabs = /^\/app(\/(welcome|login|register|otp|book|emergency|pay\/.*|booked\/.*))?\/?$/;

export function AppLayout() {
  const { users } = useAuth();
  const { pathname } = useLocation();
  return <PhoneShell><Outlet />{users.customer && !withoutTabs.test(pathname) && <Tabs key={users.customer.id} userId={users.customer.id} />}</PhoneShell>;
}
