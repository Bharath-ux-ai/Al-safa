import { CarFront, ChevronRight, CircleHelp, LogOut, Receipt, ShieldCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import { Avatar, Button, LanguageSelect, Panel, PrototypeNote } from '@/components/ui';
import { CallButton } from '@/components/booking/CallButton';
import { useAuth, useCurrentUser } from '@/context/AuthContext';
import { useI18n } from '@/context/LanguageContext';
import { useSettings } from '@/hooks/data';
import type { MessageKey } from '@/i18n/locales/en';
import { Screen } from '@/layouts/PhoneShell';
import { PaymentHistory } from '../shared/lists';
import { ProfileForm } from '../shared/ProfileForm';
import { VehicleManager } from '../shared/VehicleManager';

export function ProfileScreen() {
  const user = useCurrentUser('customer');
  const { logout } = useAuth();
  const navigate = useNavigate();
  const { t } = useI18n();
  const row = 'flex min-h-14 items-center gap-3.5 px-4 font-medium hover:bg-ground';
  const navRows: ReadonlyArray<readonly [string, MessageKey, typeof CarFront]> = [
    ['/app/vehicles', 'account.vehicles', CarFront],
    ['/app/payments', 'app.paymentHistory', Receipt],
    ['/app/help', 'app.helpSupport', CircleHelp],
    ...(user.phoneVerified ? [] : [['/app/otp', 'app.verifyMobile', ShieldCheck] as const]),
  ];
  return (
    <Screen title={t('account.profile')}>
      <div className="flex items-center gap-4"><Avatar name={user.name} size="lg" /><div className="min-w-0"><b className="block text-xl">{user.name}</b><span dir="ltr" className="block truncate text-muted">{user.email}</span></div></div>
      <Panel className="divide-y divide-line overflow-hidden">
        {navRows.map(([to, key, Icon]) => <Link key={to} to={to} className={row}><Icon size={21} className="text-blue" aria-hidden /><span className="flex-1">{t(key)}</span><ChevronRight size={18} className="text-muted rtl:rotate-180" aria-hidden /></Link>)}
      </Panel>
      <Panel title={t('lang.label')}><div className="p-4"><LanguageSelect className="w-full" /></div></Panel>
      <Panel title={t('app.yourDetails')}><div className="p-4"><ProfileForm /></div></Panel>
      <Button variant="outline" className="w-full" onClick={async () => { await logout('customer'); navigate('/app/welcome'); }}><LogOut size={18} aria-hidden />{t('auth.logOut')}</Button>
    </Screen>
  );
}
export function VehiclesScreen() { const { t } = useI18n(); return <Screen title={t('account.vehicles')} back="/app/home"><VehicleManager /></Screen>; }
export function PaymentsScreen() { const { t } = useI18n(); return <Screen title={t('app.paymentHistory')} back="/app/profile"><PaymentHistory /></Screen>; }

const helpKeys: ReadonlyArray<readonly [MessageKey, MessageKey]> = [
  ['app.help1.q', 'app.help1.a'],
  ['app.help2.q', 'app.help2.a'],
  ['app.help3.q', 'app.help3.a'],
  ['app.help4.q', 'app.help4.a'],
];
export function HelpScreen() {
  const { data: s } = useSettings();
  const { t } = useI18n();
  return (
    <Screen title={t('app.helpSupport')} back={true}>
      <div className="on-dark rounded-xl bg-navy p-5 text-white"><h2 className="text-lg">{t('app.talkPersonTitle')}</h2><p className="mt-1 mb-4 text-white/75">{t('app.talkPersonText')}</p>{s && <CallButton name={t('app.supportName')} phone={s.supportPhone} label={t('app.callSupport')} variant="accent" className="w-full" />}</div>
      <Panel className="divide-y divide-line px-4">{helpKeys.map(([q, a]) => <details key={q} className="py-3.5"><summary className="font-semibold">{t(q)}</summary><p className="mt-1.5 text-[15px] text-muted">{t(a)}</p></details>)}</Panel>
      <PrototypeNote>{t('app.helpNote')}</PrototypeNote>
    </Screen>
  );
}
