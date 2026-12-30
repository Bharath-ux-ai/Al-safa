import { useState } from 'react';
import type { User } from '@/types';
import { Button, Input } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { useI18n } from '@/context/LanguageContext';
import { useAction } from '@/hooks/useAction';
import { check, collect, hasErrors, normalisePhone, type Errors } from '@/utils/validation';

export function RegisterForm({ onSuccess }: { onSuccess: (user: User) => void }) {
  const auth = useAuth();
  const { busy, run } = useAction();
  const { t } = useI18n();
  const [form, setForm] = useState({ name: '', phone: '', email: '', password: '' });
  const [errors, setErrors] = useState<Errors<typeof form>>({});
  const field = (key: keyof typeof form) => ({ value: form[key], error: errors[key], onChange: (e: React.ChangeEvent<HTMLInputElement>) => { setForm({ ...form, [key]: e.target.value }); setErrors({ ...errors, [key]: undefined }); } });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const found = collect<typeof form>({ name: check.name(form.name), phone: check.phone(form.phone), email: check.email(form.email), password: check.password(form.password) });
    setErrors(found);
    if (hasErrors(found)) return;
    const user = await run(() => auth.register({ ...form, phone: normalisePhone(form.phone) }));
    if (user) onSuccess(user);
  };
  return (
    <form noValidate onSubmit={submit} className="space-y-4">
      <Input label={t('auth.fullName')} autoComplete="name" {...field('name')} />
      <Input label={t('auth.mobile')} type="tel" autoComplete="tel" placeholder={t('auth.mobilePlaceholder')} {...field('phone')} />
      <Input label={t('auth.email')} type="email" autoComplete="email" {...field('email')} />
      <Input label={t('auth.password')} type="password" autoComplete="new-password" hint={t('auth.passwordHint')} {...field('password')} />
      <Button type="submit" size="lg" className="w-full" loading={busy}>{t('auth.createAccountLink')}</Button>
    </form>
  );
}
