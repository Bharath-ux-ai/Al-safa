import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Button, Input, PrototypeNote } from '@/components/ui';
import { HeroScene } from '@/components/brand/HeroScene';
import { Logo } from '@/components/brand/Logo';
import { useAuth, useCurrentUser } from '@/context/AuthContext';
import { useI18n } from '@/context/LanguageContext';
import { useAction } from '@/hooks/useAction';
import { useQuery } from '@/hooks/useQuery';
import { Screen } from '@/layouts/PhoneShell';
import { LoginForm } from '@/modules/auth/LoginForm';
import { RegisterForm } from '@/modules/auth/RegisterForm';
import { useReturnTo } from '@/routes/RequireRole';
import { services } from '@/services';
import { phoneText } from '@/utils/format';

export function SplashScreen() {
  const { users, ready } = useAuth();
  const navigate = useNavigate();
  const { t } = useI18n();
  const signedIn = !!users.customer;
  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(() => navigate(signedIn ? '/app/home' : '/app/welcome', { replace: true }), 1500);
    return () => clearTimeout(timer);
  }, [ready, signedIn, navigate]);
  return <main className="grid flex-1 place-items-center bg-navy"><div className="text-center"><Logo dark className="animate-rise text-4xl [&>span]:text-3xl [&>span]:leading-11" /><p className="mt-3 text-white/70">{t('app.splashTagline')}</p></div></main>;
}

export function WelcomeScreen() {
  const { t } = useI18n();
  return (
    <main className="on-dark flex flex-1 flex-col overflow-y-auto bg-navy text-white">
      <div className="px-6 pt-10"><Logo dark /></div>
      <HeroScene className="mt-4 min-h-52 w-full flex-1" />
      <div className="px-6 pt-7 pb-8">
        <h1 className="text-[34px] leading-[1.05] font-extrabold tracking-[-0.035em]">{t('app.welcomeTitle')}</h1>
        <p className="mt-3 text-white/75">{t('app.welcomeText')}</p>
        <div className="mt-6 grid gap-3"><Button to="/app/register" variant="accent" size="lg">{t('auth.createAccountLink')}</Button><Button to="/app/login" variant="light" size="lg">{t('auth.loginTitle')}</Button></div>
      </div>
    </main>
  );
}

const link = 'font-semibold text-blue underline underline-offset-4';
export function AppLogin() {
  const navigate = useNavigate(); const to = useReturnTo('/app/home');
  const { t } = useI18n();
  return <Screen title={t('auth.loginTitle')} back="/app/welcome"><LoginForm role="customer" onSuccess={() => navigate(to, { replace: true })} /><p className="text-[15px]">{t('auth.newHere')} <Link className={link} to="/app/register">{t('auth.createAccountLink')}</Link></p></Screen>;
}
export function AppRegister() {
  const navigate = useNavigate();
  const { t } = useI18n();
  return <Screen title={t('auth.registerTitle')} back="/app/welcome"><RegisterForm onSuccess={() => navigate('/app/otp', { replace: true })} /><p className="text-[15px]">{t('auth.alreadyRegistered')} <Link className={link} to="/app/login">{t('auth.loginLink')}</Link></p></Screen>;
}

export function OtpScreen() {
  const user = useCurrentUser('customer');
  const navigate = useNavigate();
  const { busy, run } = useAction();
  const { t } = useI18n();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string>();
  const { data } = useQuery(() => services.auth.requestOtp(user.id), [user.id]);
  const verify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(code)) { setError('Enter the 6-digit code.'); return; }
    if (await run(() => services.auth.verifyOtp(user.id, code), t('app.otpVerified'))) navigate('/app/home', { replace: true });
  };
  return (
    <Screen title={t('app.otpTitle')}>
      <p className="text-muted">{t('app.otpPrompt')} <b dir="ltr" className="tnum inline-block text-navy">{phoneText(user.phone)}</b>.</p>
      <PrototypeNote>{t('app.otpProto')} <b dir="ltr" className="tnum">{data?.demoCode ?? '……'}</b>.</PrototypeNote>
      <form noValidate onSubmit={verify} className="space-y-4">
        <Input label={t('app.otpCodeLabel')} inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} error={error} onChange={(e) => { setCode(e.target.value.replace(/\D/g, '')); setError(undefined); }} />
        <Button type="submit" size="lg" className="w-full" loading={busy}>{t('app.otpSubmit')}</Button>
        <Button variant="ghost" className="w-full" onClick={() => navigate('/app/home', { replace: true })}>{t('app.otpSkip')}</Button>
      </form>
    </Screen>
  );
}
