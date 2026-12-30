import { CarFront, ClipboardList, House, LogOut, Navigation, Receipt, UserRound, Wrench } from 'lucide-react';
import { NavLink, Outlet, useNavigate } from 'react-router';
import { Avatar } from '@/components/ui';
import { useAuth, useCurrentUser } from '@/context/AuthContext';
import { useI18n } from '@/context/LanguageContext';
import type { MessageKey } from '@/i18n/locales/en';

const items: ReadonlyArray<readonly [string, MessageKey, typeof House]> = [
  ['/account', 'account.overview', House],
  ['/book', 'account.bookService', Wrench],
  ['/account/active', 'account.activeBooking', Navigation],
  ['/account/bookings', 'account.bookings', ClipboardList],
  ['/account/vehicles', 'account.vehicles', CarFront],
  ['/account/payments', 'account.payments', Receipt],
  ['/account/profile', 'account.profile', UserRound],
];

export function AccountLayout() {
  const user = useCurrentUser('customer');
  const { logout } = useAuth();
  const navigate = useNavigate();
  const { t } = useI18n();
  const cls = 'flex min-h-11 shrink-0 items-center gap-3 rounded-lg px-3 text-[15px] font-medium whitespace-nowrap';
  return (
    <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-10 lg:px-6 lg:py-12">
      <aside className="min-w-0">
        <div className="mb-5 hidden items-center gap-3 lg:flex"><Avatar name={user.name} /><b className="min-w-0 truncate">{user.name}</b></div>
        <nav aria-label={t('account.navAria')} className="no-bar -mx-4 flex gap-1 overflow-x-auto px-4 lg:mx-0 lg:flex-col lg:px-0">
          {items.map(([to, key, Icon]) => <NavLink key={to} to={to} end={to === '/account'} className={({ isActive }) => `${cls} ${isActive ? 'bg-navy text-white' : 'hover:bg-white'}`}><Icon size={19} aria-hidden />{t(key)}</NavLink>)}
          <button type="button" onClick={async () => { await logout('customer'); navigate('/'); }} className={`${cls} text-muted hover:bg-white`}><LogOut size={19} aria-hidden />{t('auth.logOut')}</button>
        </nav>
      </aside>
      <div className="@container min-w-0"><Outlet /></div>
    </div>
  );
}
