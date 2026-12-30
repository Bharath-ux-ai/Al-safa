import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { RotateCcw } from 'lucide-react';
import { ConfirmDialog, LanguageSelect } from '@/components/ui';
import { useEmbedded } from '@/context/EmbeddedContext';
import { useI18n } from '@/context/LanguageContext';
import { useAction } from '@/hooks/useAction';
import type { MessageKey } from '@/i18n/locales/en';
import { services } from '@/services';

const links: Array<{ to: string; key: MessageKey; on: (p: string) => boolean }> = [
  { to: '/demo', key: 'demoBar.guide', on: (p: string) => p === '/demo' },
  { to: '/', key: 'demoBar.website', on: (p: string) => !/^\/(demo|app|tech|admin)(\/|$)/.test(p) },
  { to: '/app/home', key: 'demoBar.customerApp', on: (p: string) => p.startsWith('/app') },
  { to: '/tech', key: 'demoBar.techApp', on: (p: string) => p.startsWith('/tech') },
  { to: '/admin', key: 'demoBar.admin', on: (p: string) => p.startsWith('/admin') },
  { to: '/demo/live', key: 'demoBar.live', on: (p: string) => p === '/demo/live' },
];

export function ResetDemoDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { run } = useAction();
  const navigate = useNavigate();
  const { t } = useI18n();
  return (
    <ConfirmDialog
      open={open}
      onClose={onClose}
      danger
      title={t('demoBar.resetTitle')}
      confirmLabel={t('demoBar.resetConfirm')}
      cancelLabel={t('demoBar.resetCancel')}
      message={t('demoBar.resetMessage')}
      onConfirm={async () => { await run(() => services.demo.reset(), t('demoBar.resetSuccess')); navigate('/demo'); }}
    />
  );
}

/** Always-visible strip for moving between the four experiences. */
export function DemoBar() {
  const { pathname } = useLocation();
  const [resetting, setResetting] = useState(false);
  const bar = useRef<HTMLElement>(null);
  const { t } = useI18n();
  useEffect(() => {
    const on = bar.current?.querySelector<HTMLElement>('[aria-current]');
    if (on && bar.current) bar.current.scrollLeft = on.offsetLeft - 12;
  }, [pathname]);
  if (useEmbedded()) return null;
  return (
    <nav ref={bar} aria-label={t('demoBar.navLabel')} className="on-dark no-bar sticky top-0 z-50 flex h-11 items-center gap-1 overflow-x-auto bg-[#0a1220] px-3 text-sm text-white">
      {links.map((l) => (
        <Link key={l.to} to={l.to} aria-current={l.on(pathname) ? 'page' : undefined}
          className={`flex h-8 shrink-0 items-center rounded-md px-3 font-medium ${l.on(pathname) ? 'bg-yellow text-navy' : 'text-white/75 hover:text-white'}`}>{t(l.key)}</Link>
      ))}
      <div className="ms-auto flex shrink-0 items-center gap-2">
        <LanguageSelect variant="dark" compact />
        <button type="button" onClick={() => setResetting(true)} className="flex h-8 shrink-0 items-center gap-1.5 rounded-md px-3 font-medium text-white/75 hover:text-white"><RotateCcw size={15} aria-hidden />{t('demoBar.reset')}</button>
      </div>
      <ResetDemoDialog open={resetting} onClose={() => setResetting(false)} />
    </nav>
  );
}
