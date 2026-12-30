import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { Providers } from '@/app/Providers';
import { Tabs } from '@/components/ui';
import { EmbeddedContext } from '@/context/EmbeddedContext';
import { useI18n } from '@/context/LanguageContext';
import { OverlayLayer } from '@/context/OverlayContext';
import type { MessageKey } from '@/i18n/locales/en';
import { paneRoutes } from '@/routes/paneRoutes';

/** Runs a second copy of the app with its own history. All panes share one data store. */
function Pane({ title, start, phone }: { title: string; start: string; phone?: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const mount = document.createElement('div');
    mount.style.height = '100%';
    host.current!.append(mount);
    const root = createRoot(mount);
    const router = createMemoryRouter(paneRoutes(), { initialEntries: [start] });
    const app = <RouterProvider router={router} />;
    root.render(<EmbeddedContext value><Providers>{phone ? app : <OverlayLayer className="relative h-full overflow-hidden"><div className="h-full overflow-y-auto">{app}</div></OverlayLayer>}</Providers></EmbeddedContext>);
    return () => { setTimeout(() => { root.unmount(); router.dispose(); mount.remove(); }); };
  }, [start, phone]);
  return (
    <section aria-label={title} className="flex h-full min-w-0 flex-col">
      <h2 className="mb-2 text-center text-sm font-semibold text-white">{title}</h2>
      <div ref={host} className={`relative min-h-0 flex-1 overflow-hidden bg-ground ${phone ? 'rounded-[34px] border-[7px] border-[#0a1220]' : 'rounded-xl'}`} />
    </section>
  );
}

const panes: ReadonlyArray<{ id: 'customer' | 'admin' | 'technician'; titleKey: MessageKey; tabKey: MessageKey; start: string; phone?: boolean }> = [
  { id: 'customer', titleKey: 'live.paneCustomer', tabKey: 'demoBar.customerApp', start: '/app/home', phone: true },
  { id: 'admin', titleKey: 'live.paneAdmin', tabKey: 'demoBar.admin', start: '/admin' },
  { id: 'technician', titleKey: 'live.paneTech', tabKey: 'demoBar.techApp', start: '/tech', phone: true },
];

export function LivePage() {
  const [wide, setWide] = useState(() => window.innerWidth >= 1200);
  const [tab, setTab] = useState<(typeof panes)[number]['id']>('customer');
  const { t } = useI18n();
  useEffect(() => { const f = () => setWide(window.innerWidth >= 1200); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []);
  return (
    <main className="flex h-[calc(100dvh-44px)] flex-col bg-navy-700 p-3">
      <h1 className="sr-only">{t('live.title')}</h1>
      {!wide && <div className="mb-3"><Tabs label={t('live.chooseApp')} value={tab} onChange={setTab} items={panes.map((p) => ({ value: p.id, label: t(p.tabKey) }))} /></div>}
      <div className={`min-h-0 flex-1 ${wide ? 'grid grid-cols-[372px_minmax(0,1fr)_372px] gap-4' : ''}`}>
        {panes.map((p) => <div key={p.id} hidden={!wide && tab !== p.id} className={`h-full min-h-0 min-w-0 ${p.phone && !wide ? 'mx-auto max-w-[402px]' : ''}`}><Pane title={t(p.titleKey)} start={p.start} phone={p.phone} /></div>)}
      </div>
    </main>
  );
}
