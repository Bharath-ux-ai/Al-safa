import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import { Menu, Phone, X } from 'lucide-react';
import { Button, LanguageSelect, ScrollProgressBar } from '@/components/ui';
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
  ['/contact', 'nav.contact'],
];

function CustomerAlerts({ id }: { id: string }) {
  useStatusAlerts('customer', id);
  return null;
}

function Header() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const user = useAuth().users.customer;
  const { t } = useI18n();
  useEffect(() => setOpen(false), [pathname]);

  const account = user
    ? { to: '/account', label: firstName(user.name) }
    : { to: '/login', label: t('nav.login') };

  const desktopLink = ({ isActive }: { isActive: boolean }) =>
    `relative flex h-10 items-center px-0.5 text-[14px] font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-yellow-dark after:absolute after:inset-x-0 after:bottom-0.5 after:h-[2px] after:origin-left after:rounded-full after:bg-yellow-dark after:transition-transform after:duration-200 ${
      isActive
        ? 'text-navy after:scale-x-100'
        : 'text-navy/65 hover:text-navy after:scale-x-0 hover:after:scale-x-100'
    }`;

  const mobileLink = ({ isActive }: { isActive: boolean }) =>
    `flex min-h-11 items-center rounded-xl px-3.5 text-[15px] font-medium transition-colors ${
      isActive ? 'bg-navy/[0.06] text-navy font-semibold' : 'text-navy/75 hover:bg-navy/[0.04] hover:text-navy'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-navy/[0.08] bg-ground/92 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-3.5 sm:h-[74px] sm:gap-4 sm:px-6">
        <Link to="/" aria-label={t('nav.homeAria')} className="shrink-0 rounded-lg py-1 focus-visible:outline-2 focus-visible:outline-yellow-dark">
          <Logo />
        </Link>

        <nav aria-label={t('nav.mainLabel')} className="hidden items-center gap-8 xl:flex 2xl:gap-10">
          {nav.map(([to, key]) => (
            <NavLink key={to} to={to} end={to === '/'} className={desktopLink}>
              {t(key)}
            </NavLink>
          ))}
        </nav>

        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <LanguageSelect compact className="hidden md:inline-flex" />
          <span aria-hidden className="hidden h-4 w-px bg-line xl:block" />
          <NavLink
            to={account.to}
            className={({ isActive }) =>
              `hidden h-9 items-center rounded-full px-3.5 text-[13px] font-medium whitespace-nowrap transition-colors xl:inline-flex ${
                isActive
                  ? 'bg-navy/[0.07] text-navy'
                  : 'text-navy/70 hover:bg-navy/[0.05] hover:text-navy'
              }`
            }
          >
            {account.label}
          </NavLink>
          <Button to="/book" size="sm" className="h-9 max-w-[44vw] rounded-full px-3 text-xs font-semibold sm:h-10 sm:max-w-none sm:px-5 sm:text-[13px]">
            <span className="truncate">{t('nav.bookNow')}</span>
          </Button>
          <button
            type="button"
            aria-label={open ? t('nav.closeMenu') : t('nav.openMenu')}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className="grid size-9 shrink-0 place-items-center rounded-full border border-navy/10 bg-white/80 text-navy transition-colors hover:bg-white sm:size-10 xl:hidden"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {open && (
        <nav aria-label={t('nav.mainLabel')} className="animate-rise border-t border-line bg-ground px-4 py-4 shadow-md xl:hidden">
          <div className="space-y-1.5">
            {nav.map(([to, key]) => (
              <NavLink key={to} to={to} end={to === '/'} className={mobileLink}>
                {t(key)}
              </NavLink>
            ))}
            <NavLink to={account.to} className={mobileLink}>
              {user ? t('nav.myAccount') : t('nav.login')}
            </NavLink>
          </div>
          <div className="mt-3 border-t border-line pt-3 md:hidden">
            <LanguageSelect className="flex w-full" />
          </div>
        </nav>
      )}
    </header>
  );
}

function Footer() {
  const { data: rawSettings } = useSettings();
  const { t, areaName, settingsText } = useI18n();
  const s = rawSettings ? settingsText(rawSettings) : undefined;
  const col = 'space-y-2.5 text-[14px] text-white/65 [&_a]:inline-block [&_a]:py-0.5 [&_a]:transition-colors [&_a:hover]:text-white';
  return (
    <footer className="on-dark border-t border-white/10 bg-navy text-white">
      <div className="mx-auto grid max-w-6xl gap-9 px-4 py-12 sm:grid-cols-2 sm:gap-10 sm:py-16 lg:grid-cols-[1.6fr_1fr_1fr_1.4fr] lg:px-6 lg:py-20">
        <div>
          <Logo dark />
          <p className="mt-4 max-w-xs text-[14px] leading-relaxed text-white/65">{t('footer.tagline')}</p>
        </div>
        <div className={col}>
          <h2 className="mb-3 text-sm font-semibold text-white">{t('footer.company')}</h2>
          {nav.slice(1).map(([to, key]) => (
            <p key={to}><Link to={to}>{t(key)}</Link></p>
          ))}
          <p><Link to="/service-areas">{t('nav.serviceAreas')}</Link></p>
          <p><Link to="/admin">{t('demoBar.admin')}</Link></p>
          <p><Link to="/privacy">{t('footer.privacy')}</Link></p>
          <p><Link to="/terms">{t('footer.terms')}</Link></p>
        </div>
        <div className={col}>
          <h2 className="mb-3 text-sm font-semibold text-white">{t('footer.popularAreas')}</h2>
          {AREAS.slice(0, 6).map((a) => (
            <p key={a.id}><Link to={`/service-areas?area=${a.id}`}>{areaName(a.id)}</Link></p>
          ))}
        </div>
        <div className={col}>
          <h2 className="mb-3 text-sm font-semibold text-white">{t('footer.reachUs')}</h2>
          <p dir="ltr" className="tnum inline-flex items-center gap-2 font-mono text-base font-medium text-yellow sm:text-lg">
            <Phone size={16} aria-hidden />
            {s?.supportPhone}
          </p>
          <p dir="ltr" className="break-all text-white/80">{s?.supportEmail}</p>
          <p className="leading-relaxed">{s?.address}</p>
        </div>
      </div>
      <div className="border-t border-white/10 px-4 py-6 text-center text-[13px] text-white/50">
        {t('footer.disclaimer')}
      </div>
    </footer>
  );
}

export function WebsiteLayout() {
  const user = useAuth().users.customer;
  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip">
      <ScrollProgressBar />
      {user && <CustomerAlerts key={user.id} id={user.id} />}
      <Header />
      <main id="main-content" className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
