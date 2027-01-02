import { Navigate, Outlet, useLocation } from 'react-router';
import { LoaderCircle } from 'lucide-react';
import type { Role } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { useI18n } from '@/context/LanguageContext';

/** Guards a branch of routes and remembers where the visitor was going. */
export function RequireRole({ role, login }: { role: Role; login: string }) {
  const { users, ready } = useAuth();
  const { pathname, search } = useLocation();
  const { t } = useI18n();
  if (!ready) return <div role="status" aria-label={t('ui.loading')} className="grid h-full min-h-60 flex-1 place-items-center"><LoaderCircle className="animate-spin text-blue" /></div>;
  if (!users[role]) return <Navigate to={login} replace state={{ from: pathname + search }} />;
  return <Outlet />;
}
export const useReturnTo = (fallback: string) => {
  const { state } = useLocation() as { state: { from?: string } | null };
  return state?.from ?? fallback;
};
