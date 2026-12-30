import { useEffect, useRef, type ReactNode } from 'react';
import { useLocation, useNavigate, NavLink } from 'react-router';
import { ChevronLeft, type LucideIcon } from 'lucide-react';
import { useI18n } from '@/context/LanguageContext';
import { OverlayLayer } from '@/context/OverlayContext';
import { ToastViewport } from '@/context/ToastContext';
import { useEmbedded } from '@/context/EmbeddedContext';

/** Fills the screen on a phone; draws a device around the app on anything wider. */
export function PhoneShell({ children }: { children: ReactNode }) {
  const embedded = useEmbedded();
  if (embedded) return <OverlayLayer className="@container relative flex h-full flex-col overflow-hidden bg-ground">{children}<ToastViewport position="absolute" /></OverlayLayer>;
  return (
    <div className="bg-[#d8e0ed] sm:grid sm:min-h-[calc(100dvh-44px)] sm:place-items-center sm:py-5">
      <OverlayLayer className="relative flex h-[calc(100dvh-44px)] w-full flex-col overflow-hidden bg-ground sm:h-[min(844px,calc(100dvh-84px))] sm:w-[402px] sm:rounded-[42px] sm:border-[9px] sm:border-navy sm:shadow-pop">
        {children}<ToastViewport position="absolute" />
      </OverlayLayer>
    </div>
  );
}

/** One app screen: header, scrolling body, optional sticky footer. */
export function Screen({ title, back, action, footer, children, bare }: {
  title?: string; back?: string | true; action?: ReactNode; footer?: ReactNode; children: ReactNode; bare?: boolean;
}) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const body = useRef<HTMLElement>(null);
  const { t } = useI18n();
  useEffect(() => { body.current?.scrollTo(0, 0); }, [pathname]);
  return (
    <>
      {title && (
        <header className="flex h-14 shrink-0 items-center gap-1 border-b border-line bg-white px-4">
          {back && <button type="button" aria-label={t('ui.back')} onClick={() => (back === true ? navigate(-1) : navigate(back))} className="-ms-2.5 grid size-11 place-items-center rounded-lg hover:bg-ground"><ChevronLeft size={24} className="rtl:rotate-180" /></button>}
          <h1 className="flex-1 truncate text-lg">{title}</h1>{action}
        </header>
      )}
      <main ref={body} className={`@container min-h-0 flex-1 overflow-y-auto ${bare ? '' : 'space-y-5 p-4 pb-8'}`}>{children}</main>
      {footer && <div className="shrink-0 border-t border-line bg-white p-4">{footer}</div>}
    </>
  );
}

export interface TabItem { to: string; label: string; icon: LucideIcon; end?: boolean; badge?: number }

export function TabBar({ items }: { items: TabItem[] }) {
  const { t } = useI18n();
  return (
    <nav aria-label={t('app.navAria')} className="flex shrink-0 border-t border-line bg-white pb-[env(safe-area-inset-bottom)]">
      {items.map(({ to, label, icon: Icon, end, badge }) => (
        <NavLink key={to} to={to} end={end} className={({ isActive }) => `relative flex h-16 flex-1 flex-col items-center justify-center gap-1 text-xs font-semibold ${isActive ? 'text-blue' : 'text-muted'}`}>
          {({ isActive }) => <>
            {isActive && <span aria-hidden className="absolute top-0 h-[3px] w-9 rounded-b bg-blue" />}
            <span className="relative"><Icon size={22} aria-hidden />{!!badge && <span className="tnum absolute -top-1.5 -end-2.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-yellow px-1 text-[11px] font-bold text-navy">{badge}</span>}</span>
            {label}
          </>}
        </NavLink>
      ))}
    </nav>
  );
}
