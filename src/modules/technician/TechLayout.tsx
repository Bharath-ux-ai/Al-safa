import { ClipboardList, History, House, UserRound, Wallet } from 'lucide-react';
import { Outlet } from 'react-router';
import { PhoneShell, TabBar } from '@/layouts/PhoneShell';
import { useCurrentUser } from '@/context/AuthContext';
import { useI18n } from '@/context/LanguageContext';
import { useBookings } from '@/hooks/data';
import { useStatusAlerts } from '@/hooks/useStatusAlerts';

export const TechShell = () => <PhoneShell><Outlet /></PhoneShell>;

/** Signed-in technician screens. Every query below this is limited to their own jobs. */
export function TechTabs() {
  const user = useCurrentUser('technician');
  const { data } = useBookings({ technicianId: user.id });
  const { t } = useI18n();
  useStatusAlerts('technician', user.id);
  return (
    <><Outlet /><TabBar items={[
      { to: '/tech', label: t('tech.tab.today'), icon: House, end: true },
      { to: '/tech/jobs', label: t('tech.tab.jobs'), icon: ClipboardList, badge: data?.filter((b) => b.status === 'assigned').length },
      { to: '/tech/history', label: t('tech.tab.history'), icon: History },
      { to: '/tech/earnings', label: t('tech.tab.earnings'), icon: Wallet },
      { to: '/tech/profile', label: t('tech.tab.profile'), icon: UserRound },
    ]} /></>
  );
}
