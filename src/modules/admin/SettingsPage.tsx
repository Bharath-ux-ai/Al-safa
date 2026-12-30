import { useState } from 'react';
import type { Settings } from '@/types';
import { Button, Input, LanguageSelect, Panel, Skeleton, Switch } from '@/components/ui';
import { useI18n } from '@/context/LanguageContext';
import { ResetDemoDialog } from '@/layouts/DemoBar';
import { useSettings } from '@/hooks/data';
import { useAction } from '@/hooks/useAction';
import { services } from '@/services';
import { check, collect, hasErrors, type Errors } from '@/utils/validation';
import { AdminPage } from './shared';

function Editor({ settings }: { settings: Settings }) {
  const [form, setForm] = useState({ businessName: settings.businessName, supportPhone: settings.supportPhone, supportEmail: settings.supportEmail, address: settings.address });
  const [errors, setErrors] = useState<Errors<typeof form>>({});
  const [resetting, setResetting] = useState(false);
  const { busy, run } = useAction();
  const { t } = useI18n();
  const field = (k: keyof typeof form, label: string) => <Input label={label} value={form[k]} error={errors[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />;
  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const found = collect<typeof form>({ businessName: check.required(form.businessName, 'the business name'), supportPhone: form.supportPhone.replace(/\D/g, '').length < 10 ? 'Enter a full phone number.' : undefined, supportEmail: check.email(form.supportEmail), address: check.required(form.address, 'the address') });
    setErrors(found);
    if (!hasErrors(found)) void run(() => services.settings.update(form), t('admin.settingsSaved'));
  };
  return (
    <AdminPage title={t('admin.settingsTitle')}>
      <div className="max-w-2xl space-y-6">
        <Panel className="flex items-center justify-between gap-5 p-5"><div><h2 className="text-base">{t('admin.acceptNewBookings')}</h2><p className="text-[15px] text-muted">{t('admin.acceptNewBookingsDesc')}</p></div><Switch label={t('admin.acceptNewBookings')} checked={settings.acceptingBookings} disabled={busy} onChange={(v) => run(() => services.settings.update({ acceptingBookings: v }), v ? t('admin.bookingsOpenToast') : t('admin.bookingsPausedToast'))} /></Panel>
        <Panel title={t('admin.languageTitle')}><div className="space-y-3 p-5"><p className="text-[15px] text-muted">{t('admin.languageDesc')}</p><LanguageSelect className="w-full sm:max-w-sm" /></div></Panel>
        <Panel title={t('admin.businessDetails')}><form noValidate onSubmit={save} className="space-y-4 p-5"><p className="text-[15px] text-muted">{t('admin.businessDetailsDesc')}</p>{field('businessName', t('admin.businessName'))}{field('supportPhone', t('admin.supportPhone'))}{field('supportEmail', t('admin.supportEmail'))}{field('address', t('admin.address'))}<Button type="submit" loading={busy}>{t('admin.saveDetails')}</Button></form></Panel>
        <Panel className="flex flex-wrap items-center justify-between gap-5 p-5"><div><h2 className="text-base">{t('admin.demoData')}</h2><p className="text-[15px] text-muted">{t('admin.demoDataDesc')}</p></div><Button variant="outline" className="text-red" onClick={() => setResetting(true)}>{t('demoBar.reset')}</Button></Panel>
      </div>
      <ResetDemoDialog open={resetting} onClose={() => setResetting(false)} />
    </AdminPage>
  );
}
export function SettingsPage() { const { data } = useSettings(); return data ? <Editor settings={data} /> : <Skeleton />; }
