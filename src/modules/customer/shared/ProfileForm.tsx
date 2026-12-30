import { useState } from 'react';
import { Button, Input } from '@/components/ui';
import { useCurrentUser } from '@/context/AuthContext';
import { useI18n } from '@/context/LanguageContext';
import { useAction } from '@/hooks/useAction';
import { services } from '@/services';
import { phoneText } from '@/utils/format';
import { check, collect, hasErrors, normalisePhone, type Errors } from '@/utils/validation';

export function ProfileForm() {
  const user = useCurrentUser('customer');
  const [form, setForm] = useState({ name: user.name, email: user.email, phone: phoneText(user.phone) });
  const [errors, setErrors] = useState<Errors<typeof form>>({});
  const { busy, run } = useAction();
  const { t } = useI18n();
  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const found = collect<typeof form>({ name: check.name(form.name), email: check.email(form.email), phone: check.phone(form.phone) });
    setErrors(found);
    if (!hasErrors(found)) void run(() => services.customers.updateProfile(user.id, { name: form.name.trim(), email: form.email.trim(), phone: normalisePhone(form.phone) }), t('account.profileSaved'));
  };
  return (
    <form noValidate onSubmit={save} className="space-y-4">
      <Input label={t('auth.fullName')} value={form.name} error={errors.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      <Input label={t('auth.mobile')} type="tel" value={form.phone} error={errors.phone} hint={user.phoneVerified ? t('account.verifiedSim') : t('account.notVerified')} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
      <Input label={t('auth.email')} type="email" value={form.email} error={errors.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      <Button type="submit" loading={busy}>{t('account.saveProfile')}</Button>
    </form>
  );
}
