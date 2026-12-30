import { useEffect, useState } from 'react';
import { BadgeIndianRupee, ChartColumn, ClipboardList, LayoutDashboard, LogOut, Menu, Receipt, Settings, Users, Wrench, HardHat, X, type LucideIcon } from 'lucide-react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { Avatar } from '@/components/ui';
import { Logo } from '@/components/brand/Logo';
import { useAuth, useCurrentUser } from '@/context/AuthContext';
import { useEmbedded } from '@/context/EmbeddedContext';
import { useI18n } from '@/context/LanguageContext';
import { useBookings } from '@/hooks/data';
import { useStatusAlerts } from '@/hooks/useStatusAlerts';
import type { MessageKey } from '@/i18n/locales/en';

const items: Array<[string, MessageKey, LucideIcon]> = [
  ['/admin', 'admin.nav.overview', LayoutDashboard],
  ['/admin/bookings', 'admin.nav.bookings', ClipboardList],
  ['/admin/customers', 'admin.nav.customers', Users],
  ['/admin/technicians', 'admin.nav.technicians', HardHat],
  ['/admin/services', 'admin.nav.services', Wrench],
  ['/admin/pricing', 'admin.nav.pricing', BadgeIndianRupee],
  ['/admin/payments', 'admin.nav.payments', Receipt],
  ['/admin/reports', 'admin.nav.reports', ChartColumn],
  ['/admin/settings', 'admin.nav.settings', Settings],
];

export function AdminLayout() {
  const user = useCurrentUser('admin');
  const embedded = useEmbedded();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { data } = useBookings();
  const [open, setOpen] = useState(false);
  const { t } = useI18n();
  useStatusAlerts('admin');
  useEffect(() => setOpen(false), [pathname]);
  const pending = data?.filter((b) => b.status === 'pending').length;
  const nav = (
    <nav aria-label={t('admin.navAria')} className="flex flex-col gap-1">
      {items.map(([to, key, Icon]) => (
        <NavLink key={to} to={to} end={to === '/admin'} className={({ isActive }) => `flex min-h-11 items-center gap-3 rounded-lg px-3 text-[15px] font-medium ${isActive ? 'bg-white text-navy' : 'text-white/75 hover:bg-white/10 hover:text-white'}`}>
          <Icon size={19} aria-hidden />{t(key)}{to === '/admin/bookings' && !!pending && <span className="tnum ms-auto rounded-md bg-yellow px-1.5 text-sm font-bold text-navy" title={t('admin.pendingTooltip')}>{pending}</span>}
        </NavLink>
      ))}
      <button type="button" onClick={async () => { await logout('admin'); navigate('/admin/login'); }} className="flex min-h-11 items-center gap-3 rounded-lg px-3 text-[15px] font-medium text-white/75 hover:bg-white/10 hover:text-white"><LogOut size={19} aria-hidden />{t('auth.logOut')}</button>
    </nav>
  );
  const top = embedded ? 'top-0' : 'top-11';
  return (
    <div className="@container">
      <div className="@5xl:grid @5xl:grid-cols-[232px_minmax(0,1fr)]">
        <aside className={`on-dark sticky ${top} hidden flex-col self-start overflow-y-auto bg-navy p-4 text-white @5xl:flex ${embedded ? 'h-[calc(100dvh-100px)]' : 'h-[calc(100dvh-44px)]'}`}>
          <Logo dark className="mt-1 mb-7 px-3" />{nav}
          <div className="mt-auto flex items-center gap-3 px-2 pt-6"><Avatar name={user.name} size="sm" /><div className="min-w-0 text-sm"><b className="block truncate">{user.name}</b><span className="text-white/65">{t('role.admin')}</span></div></div>
        </aside>
        <div className="min-w-0">
          <header className={`on-dark sticky ${top} z-30 bg-navy text-white @5xl:hidden`}>
            <div className="flex h-14 items-center justify-between px-4"><Logo dark /><button type="button" aria-label={open ? t('nav.closeMenu') : t('nav.openMenu')} aria-expanded={open} onClick={() => setOpen(!open)} className="-me-2 grid size-11 place-items-center rounded-lg">{open ? <X /> : <Menu />}</button></div>
            {open && <div className="max-h-[70dvh] overflow-y-auto border-t border-white/15 p-3">{nav}</div>}
          </header>
          <main className="@container mx-auto max-w-[1240px] px-4 py-6 @5xl:px-8 @5xl:py-9"><Outlet /></main>
        </div>
      </div>
    </div>
  );
}
