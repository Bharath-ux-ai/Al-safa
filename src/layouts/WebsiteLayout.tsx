import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import { Menu, X } from 'lucide-react';
import { Button, LanguageSelect } from '@/components/ui';
import { Logo } from '@/components/brand/Logo';
import { useAuth } from '@/context/AuthContext';
import { useI18n } from '@/context/LanguageContext';
import { useSettings } from '@/hooks/data';
import { useStatusAlerts } from '@/hooks/useStatusAlerts';
import { AREAS } from '@/data/areas';
import type { MessageKey } from '@/i18n/locales/en';
import { firstName } from '@/utils/format';

const nav: ReadonlyArray<readonly [string, MessageKey]> = [
  ['/', 'nav.home'],
  ['/services', 'nav.services'],
  ['/how-it-works', 'nav.howItWorks'],
  ['/service-areas', 'nav.serviceAreas'],
  ['/contact', 'nav.contact'],
];

function CustomerAlerts({ id }: { id: string }) { useStatusAlerts('customer', id); return null; }

function Header() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const user = useAuth().users.customer;
  const { t } = useI18n();
  useEffect(() => setOpen(false), [pathname]);
  const account = user ? { to: '/account', label: firstName(user.name) } : { to: '/login', label: t('nav.login') };
  const link = ({ isActive }: { isActive: boolean }) => `flex min-h-11 items-center rounded-lg px-3 text-[15px] font-medium ${isActive ? 'text-blue' : 'hover:bg-ground'}`;
  return (
    <header className="sticky top-11 z-40 border-b border-line bg-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-1 px-4 lg:px-6">
        <Link to="/" aria-label={t('nav.homeAria')} className="me-auto rounded"><Logo /></Link>
        <nav aria-label={t('nav.mainLabel')} className="hidden items-center lg:flex">
          {nav.map(([to, key]) => <NavLink key={to} to={to} end={to === '/'} className={link}>{t(key)}</NavLink>)}
          <NavLink to={account.to} className={link}>{account.label}</NavLink>
        </nav>
        <LanguageSelect compact className="ms-2 hidden sm:inline-flex" />
        <Button to="/book" size="sm" className="ms-2 min-h-11">{t('nav.bookNow')}</Button>
        <button type="button" aria-label={open ? t('nav.closeMenu') : t('nav.openMenu')} aria-expanded={open} onClick={() => setOpen(!open)} className="grid size-11 place-items-center rounded-lg lg:hidden">{open ? <X /> : <Menu />}</button>
      </div>
      {open && (
        <nav aria-label={t('nav.mainLabel')} className="border-t border-line px-4 py-3 lg:hidden">
          {nav.map(([to, key]) => <NavLink key={to} to={to} end={to === '/'} className={link}>{t(key)}</NavLink>)}
          <NavLink to={account.to} className={link}>{user ? t('nav.myAccount') : t('nav.login')}</NavLink>
          <div className="mt-2 pt-2 border-t border-line sm:hidden"><LanguageSelect className="w-full" /></div>
        </nav>
      )}
    </header>
  );
}

function Footer() {
  const { data: s } = useSettings();
  const { t, areaName } = useI18n();
  const col = 'space-y-2.5 text-[15px] text-white/75 [&_a:hover]:text-white';
  return (
    <footer className="on-dark bg-navy text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1.4fr] lg:px-6">
        <div><Logo dark /><p className="mt-4 max-w-xs text-[15px] text-white/75">{t('footer.tagline')}</p></div>
        <div className={col}><h2 className="text-base text-white">{t('footer.company')}</h2>{nav.slice(1).map(([to, key]) => <p key={to}><Link to={to}>{t(key)}</Link></p>)}<p><Link to="/privacy">{t('footer.privacy')}</Link></p><p><Link to="/terms">{t('footer.terms')}</Link></p></div>
        <div className={col}><h2 className="text-base text-white">{t('footer.popularAreas')}</h2>{AREAS.slice(0, 6).map((a) => <p key={a.id}><Link to={`/service-areas?area=${a.id}`}>{areaName(a.id)}</Link></p>)}</div>
        <div className={col}><h2 className="text-base text-white">{t('footer.reachUs')}</h2><p dir="ltr" className="tnum inline-block text-xl font-bold text-yellow">{s?.supportPhone}</p><p dir="ltr" className="w-fit">{s?.supportEmail}</p><p>{s?.address}</p></div>
      </div>
      <p className="border-t border-white/15 px-4 py-5 text-center text-sm text-white/65">{t('footer.disclaimer')}</p>
    </footer>
  );
}

export function WebsiteLayout() {
  const user = useAuth().users.customer;
  return <div className="flex min-h-dvh flex-col">{user && <CustomerAlerts key={user.id} id={user.id} />}<Header /><main className="flex-1"><Outlet /></main><Footer /></div>;
}
