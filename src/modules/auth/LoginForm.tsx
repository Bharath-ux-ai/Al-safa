import { useEffect, useRef, useState } from 'react';
import type { Role, User } from '@/types';
import { Button, Input } from '@/components/ui';
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from '@/constants';
import { useAuth } from '@/context/AuthContext';
import { useI18n } from '@/context/LanguageContext';
import { useAction } from '@/hooks/useAction';
import { check, collect, hasErrors, type Errors } from '@/utils/validation';

export function LoginForm({ role, onSuccess }: { role: Role; onSuccess: (user: User) => void }) {
  const auth = useAuth();
  const { busy, run } = useAction();
  const { t, roleLabel } = useI18n();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState<Errors<typeof form>>({});

  // Covers a login here, one in another tab, and arriving while already signed in.
  const user = auth.users[role];
  const done = useRef(onSuccess);
  done.current = onSuccess;
  useEffect(() => { if (user) done.current(user); }, [user]);

  const submit = (work: () => Promise<User>) => run(work);
  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = collect<typeof form>({ email: check.email(form.email), password: form.password ? undefined : 'Enter your password.' });
    setErrors(found);
    if (!hasErrors(found)) void submit(() => auth.login(role, form.email, form.password));
  };

  return (
    <div className="space-y-6">
      <form noValidate onSubmit={onSubmit} className="space-y-4">
        <Input label={t('auth.email')} type="email" autoComplete="username" value={form.email} error={errors.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <Input label={t('auth.password')} type="password" autoComplete="current-password" value={form.password} error={errors.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <Button type="submit" size="lg" className="w-full" loading={busy}>{t('auth.loginTitle')}</Button>
      </form>
      <div className="rounded-xl bg-yellow-soft p-4 text-sm text-[#5a3d00]">
        <p className="font-semibold">{t('auth.demoAccount', { role: roleLabel(role).toLowerCase() })}</p>
        <p className="mt-1 break-all"><span dir="ltr">{DEMO_ACCOUNTS[role].email}</span><br />{t('auth.passwordLine', { password: DEMO_PASSWORD })}</p>
        <Button variant="accent" className="mt-3 w-full" disabled={busy} onClick={() => submit(() => auth.loginDemo(role))}>{t('auth.loginAs', { name: DEMO_ACCOUNTS[role].name })}</Button>
      </div>
    </div>
  );
}
