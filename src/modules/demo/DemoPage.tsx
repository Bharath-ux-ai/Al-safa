import { useState } from 'react';
import { Check, Globe, HardHat, LayoutDashboard, RotateCcw, Smartphone } from 'lucide-react';
import { useNavigate } from 'react-router';
import type { Booking, Role } from '@/types';
import { Button, Panel, Skeleton } from '@/components/ui';
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from '@/constants';
import { useAuth } from '@/context/AuthContext';
import { useI18n } from '@/context/LanguageContext';
import { useBookings } from '@/hooks/data';
import { useAction } from '@/hooks/useAction';
import type { MessageKey } from '@/i18n/locales/en';
import { ResetDemoDialog } from '@/layouts/DemoBar';
import { statusTime } from '@/services/booking/stateMachine';

const roles: ReadonlyArray<{ icon: typeof Globe; titleKey: MessageKey; role: Role | null; to: string; textKey: MessageKey }> = [
  { icon: Globe, titleKey: 'demo.role.website.title', role: null, to: '/', textKey: 'demo.role.website.text' },
  { icon: Smartphone, titleKey: 'demo.role.customer.title', role: 'customer', to: '/app/home', textKey: 'demo.role.customer.text' },
  { icon: HardHat, titleKey: 'demo.role.technician.title', role: 'technician', to: '/tech', textKey: 'demo.role.technician.text' },
  { icon: LayoutDashboard, titleKey: 'demo.role.admin.title', role: 'admin', to: '/admin', textKey: 'demo.role.admin.text' },
];

type Actor = Role;
interface Stage { titleKey: MessageKey; who: Actor; to: (b?: Booking) => string; done: (b?: Booking) => boolean; actionKey: MessageKey }
const reached = (s: Booking['status']) => (b?: Booking) => !!b && !!statusTime(b, s);
const stages: Stage[] = [
  { titleKey: 'demo.stage1', who: 'customer', actionKey: 'demo.action.customerApp', to: () => '/app/emergency', done: (b) => !!b },
  { titleKey: 'demo.stage2', who: 'admin', actionKey: 'demo.action.openBooking', to: (b) => `/admin/bookings/${b?.id ?? ''}`, done: (b) => !!b?.technicianId },
  { titleKey: 'demo.stage3', who: 'technician', actionKey: 'demo.action.openJob', to: (b) => `/tech/jobs/${b?.id ?? ''}`, done: reached('on_the_way') },
  { titleKey: 'demo.stage4', who: 'customer', actionKey: 'demo.action.openTracking', to: (b) => `/app/track/${b?.id ?? ''}`, done: reached('arrived') },
  { titleKey: 'demo.stage5', who: 'technician', actionKey: 'demo.action.openJob', to: (b) => `/tech/jobs/${b?.id ?? ''}`, done: reached('completed') },
  { titleKey: 'demo.stage6', who: 'customer', actionKey: 'demo.action.openPayment', to: (b) => `/app/pay/${b?.id ?? ''}`, done: (b) => b?.paymentStatus === 'paid' },
  { titleKey: 'demo.stage7', who: 'admin', actionKey: 'demo.action.openPayments', to: (b) => `/admin/payments?booking=${b?.id ?? ''}`, done: (b) => b?.paymentStatus === 'paid' },
];

export function DemoPage() {
  const navigate = useNavigate();
  const { users, loginDemo } = useAuth();
  const { data: bookings } = useBookings();
  const { busy, run } = useAction();
  const [resetting, setResetting] = useState(false);
  const { t } = useI18n();

  /** Signs in the demo account for a role if nobody is signed in, then opens the screen. */
  const open = (role: Role | null, to: string) => run(async () => { if (role && !users[role]) await loginDemo(role); navigate(to); });

  // Follow the newest booking made during this demo, not one from the sample history.
  const today = new Date().toDateString();
  const customerId = users.customer?.id ?? 'cus-1';
  const current = bookings?.find((b) => b.customerId === customerId && b.status !== 'cancelled' && new Date(b.createdAt).toDateString() === today);
  const nextIndex = stages.findIndex((s) => !s.done(current));

  return (
    <div className="min-h-[calc(100dvh-44px)]">
      <div className="on-dark bg-navy px-4 pt-12 pb-24 text-white lg:px-6"><div className="mx-auto max-w-[1104px]"><h1 className="max-w-3xl text-4xl leading-[1.05] font-extrabold tracking-[-0.035em] lg:text-5xl">{t('demo.heroTitle')}</h1><p className="mt-4 max-w-2xl text-lg text-white/75">{t('demo.heroText')}</p>
        <div className="mt-7 flex flex-wrap gap-3"><Button variant="accent" size="lg" loading={busy} onClick={() => run(async () => { for (const r of ['customer', 'technician', 'admin'] as const) if (!users[r]) await loginDemo(r); navigate('/demo/live'); })}>{t('demo.showLive')}</Button><Button variant="light" size="lg" onClick={() => setResetting(true)}><RotateCcw size={18} aria-hidden />{t('demoBar.reset')}</Button></div></div></div>
      <div className="mx-auto -mt-14 grid max-w-6xl items-start gap-6 px-4 pb-16 lg:grid-cols-[1fr_1.15fr] lg:px-6">
        <div className="space-y-6">
          <Panel className="divide-y divide-line overflow-hidden">
            {roles.map(({ icon: Icon, titleKey, role, to, textKey }) => <button key={titleKey} type="button" disabled={busy} onClick={() => open(role, to)} className="flex w-full items-center gap-4 p-5 text-start hover:bg-ground"><Icon size={28} strokeWidth={1.8} className="shrink-0 text-blue" aria-hidden /><span className="flex-1"><b className="block text-lg">{t(titleKey)}</b><span className="text-[15px] text-muted">{t(textKey)}</span></span></button>)}
          </Panel>
          <Panel title={t('demo.accountsTitle')}><div className="p-5"><ul className="space-y-3">{(['customer', 'technician', 'admin'] as const).map((r) => <li key={r}><b className="block">{DEMO_ACCOUNTS[r].name}</b><span dir="ltr" className="inline-block text-[15px] break-all text-muted">{DEMO_ACCOUNTS[r].email}</span></li>)}</ul><p className="mt-4 border-t border-line pt-4">{t('demo.passwordAll')} <b dir="ltr">{DEMO_PASSWORD}</b></p></div></Panel>
        </div>
        <Panel title={t('demo.walkthroughTitle')} action={current && <span dir="ltr" className="tnum text-sm font-medium text-muted">{current.id}</span>}>
          {!bookings ? <div className="p-5"><Skeleton /></div> : <ol className="px-5 py-2">
            {stages.map((s, i) => {
              const done = i < (nextIndex === -1 ? stages.length : nextIndex);
              const now = i === nextIndex;
              return (
                <li key={s.titleKey} className="relative flex items-center gap-4 py-3">
                  {i < stages.length - 1 && <span aria-hidden className={`absolute top-9 start-[15px] h-full border-s-2 border-dashed ${done ? 'border-green' : 'border-line'}`} />}
                  <span className={`tnum relative grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold ${done ? 'bg-green text-white' : now ? 'bg-yellow text-navy' : 'bg-[#e8ecf3] text-muted'}`}>{done ? <Check size={17} aria-label={t('demo.doneLabel')} /> : i + 1}</span>
                  <span className={`min-w-0 flex-1 font-medium ${done || now ? '' : 'text-muted'}`}>{t(s.titleKey)}</span>
                  {now && <Button size="sm" disabled={busy} onClick={() => open(s.who, s.to(current))}>{t(s.actionKey)}</Button>}
                </li>
              );
            })}
          </ol>}
          {nextIndex === -1 && <p className="border-t border-line px-5 py-4 text-[15px]"><b>{t('demo.journeyDoneBold')}</b> {t('demo.journeyDoneText')}</p>}
        </Panel>
      </div>
      <ResetDemoDialog open={resetting} onClose={() => setResetting(false)} />
    </div>
  );
}
