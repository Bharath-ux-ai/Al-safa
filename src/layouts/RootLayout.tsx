import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router';
import { ToastViewport } from '@/context/ToastContext';
import { useEmbedded } from '@/context/EmbeddedContext';
import { DemoBar } from './DemoBar';

export function RootLayout() {
  const { pathname } = useLocation();
  const embedded = useEmbedded();
  useEffect(() => { if (!embedded) window.scrollTo({ top: 0, behavior: 'instant' }); }, [pathname, embedded]);
  return (
    <>
      <DemoBar />
      <Outlet />
      <ToastViewport position={embedded ? 'absolute' : 'fixed'} />
    </>
  );
}
