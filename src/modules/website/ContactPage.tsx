import { useState } from 'react';
import { CircleCheck } from 'lucide-react';
import { Button, Facts, Input, Panel, Textarea } from '@/components/ui';
import { useI18n } from '@/context/LanguageContext';
import { useSettings } from '@/hooks/data';
import { check, collect, hasErrors, type Errors } from '@/utils/validation';
import { EmergencyBand, Heading, Section } from './sections';

export function ContactBlock() {
  const { data: s } = useSettings();
  const { t } = useI18n();
  const blank = { name: '', email: '', message: '' };
  const [form, setForm] = useState(blank);
  const [errors, setErrors] = useState<Errors<typeof blank>>({});
  const [sent, setSent] = useState(false);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = collect<typeof blank>({ name: check.name(form.name), email: check.email(form.email), message: check.required(form.message, 'a message') });
    setErrors(found);
    if (!hasErrors(found)) { setSent(true); setForm(blank); }
  };
  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
      <Facts className="self-start" rows={[
        [t('contact.emergencyLine'), <b key="p" dir="ltr" className="tnum inline-block">{s?.supportPhone}</b>],
        [t('contact.email'), <span key="e" dir="ltr" className="inline-block">{s?.supportEmail}</span>],
        [t('contact.office'), s?.address],
        [t('contact.hoursLabel'), t('contact.hoursValue')],
      ]} />
      <Panel className="p-5 sm:p-7">
        {sent ? (
          <div role="status"><CircleCheck size={36} className="text-green" aria-hidden /><h3 className="mt-3 text-xl">{t('contact.sentTitle')}</h3><p className="mt-1 text-muted">{t('contact.sentText')}</p><Button variant="outline" className="mt-5" onClick={() => setSent(false)}>{t('contact.writeAnother')}</Button></div>
        ) : (
          <form noValidate onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
            <Input label={t('contact.nameLabel')} autoComplete="name" value={form.name} error={errors.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <Input label={t('contact.emailLabel')} type="email" autoComplete="email" value={form.email} error={errors.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <Textarea className="sm:col-span-2" label={t('contact.messageLabel')} value={form.message} error={errors.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
            <Button type="submit" size="lg" className="sm:col-span-2 sm:justify-self-start">{t('contact.send')}</Button>
          </form>
        )}
      </Panel>
    </div>
  );
}
export function ContactPage() {
  const { t } = useI18n();
  return <><Section><Heading as="h1" title={t('contact.title')} text={t('contact.text')} /><ContactBlock /></Section><EmergencyBand /></>;
}
