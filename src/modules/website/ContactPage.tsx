import { useState } from 'react';
import { CircleCheck, FileText, ShieldCheck, Truck } from 'lucide-react';
import fleetHub from '@/assets/images/fleet-hub.jpg';
import { Button, Facts, Input, Panel, ParallaxImage, Reveal, ScrollRule, ScrollScale, Textarea } from '@/components/ui';
import { useI18n } from '@/context/LanguageContext';
import { useSettings } from '@/hooks/data';
import type { MessageKey } from '@/i18n/locales/en';
import { check, collect, hasErrors, type Errors } from '@/utils/validation';
import { EmergencyBand, Heading, Section } from './sections';

export function ContactBlock() {
  const { data: rawSettings } = useSettings();
  const { t, settingsText } = useI18n();
  const s = rawSettings ? settingsText(rawSettings) : undefined;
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
    <div className="grid gap-8 sm:gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
      <Reveal variant="start" className="min-w-0">
        <Facts className="self-start" rows={[
          [t('contact.emergencyLine'), <b key="p" dir="ltr" className="tnum inline-block font-mono">{s?.supportPhone}</b>],
          [t('contact.email'), <span key="e" dir="ltr" className="inline-block break-all">{s?.supportEmail}</span>],
          [t('contact.office'), s?.address],
          [t('contact.hoursLabel'), t('contact.hoursValue')],
        ]} />
      </Reveal>
      <Reveal variant="end" delay={100} className="min-w-0">
        <Panel className="rounded-2xl p-5 sm:p-8">
          {sent ? (
            <div role="status">
              <CircleCheck size={34} className="text-green" aria-hidden />
              <h3 className="mt-3 text-xl font-semibold">{t('contact.sentTitle')}</h3>
              <p className="mt-1.5 text-muted">{t('contact.sentText')}</p>
              <Button variant="outline" className="mt-5 rounded-full px-6" onClick={() => setSent(false)}>
                {t('contact.writeAnother')}
              </Button>
            </div>
          ) : (
            <form noValidate onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
              <Input label={t('contact.nameLabel')} autoComplete="name" value={form.name} error={errors.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <Input label={t('contact.emailLabel')} type="email" autoComplete="email" value={form.email} error={errors.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              <Textarea className="sm:col-span-2" label={t('contact.messageLabel')} value={form.message} error={errors.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
              <Button type="submit" size="lg" className="w-full justify-center rounded-full px-7 sm:col-span-2 sm:w-auto sm:justify-self-start">{t('contact.send')}</Button>
            </form>
          )}
        </Panel>
      </Reveal>
    </div>
  );
}

const fleetPlans: ReadonlyArray<readonly [typeof ShieldCheck, MessageKey, MessageKey]> = [
  [ShieldCheck, 'contact.fleet1.title', 'contact.fleet1.text'],
  [FileText, 'contact.fleet2.title', 'contact.fleet2.text'],
  [Truck, 'contact.fleet3.title', 'contact.fleet3.text'],
];

const quotes: ReadonlyArray<readonly [MessageKey, MessageKey]> = [
  ['home.quote1.text', 'home.quote1.who'],
  ['home.quote2.text', 'home.quote2.who'],
  ['home.quote3.text', 'home.quote3.who'],
];

export function ContactPage() {
  const { t } = useI18n();
  return (
    <>
      <section className="on-dark relative flex min-h-[240px] items-end overflow-hidden bg-navy text-white sm:min-h-[300px] lg:min-h-[360px]">
        <div className="absolute inset-0">
          <ParallaxImage
            src={fleetHub}
            alt={t('home.fleetPhotoAlt')}
            className="h-full w-full"
            imgClassName="opacity-65"
            overlay="bg-gradient-to-t from-navy via-navy/60 to-navy/20"
          />
        </div>
        <div className="relative z-10 mx-auto w-full max-w-[1104px] px-4 py-12 sm:py-14 lg:px-6 lg:py-20">
          <Reveal>
            <p className="text-xs font-medium text-yellow sm:text-sm">{t('contact.eyebrow')}</p>
            <h1 className="mt-2 max-w-2xl text-3xl leading-[1.08] font-semibold tracking-[-0.03em] sm:mt-2.5 sm:text-4xl lg:text-[52px]">
              {t('contact.title')}
            </h1>
            <p className="mt-3 max-w-2xl text-base text-white/80 sm:mt-4 sm:text-lg">{t('contact.text')}</p>
          </Reveal>
        </div>
      </section>

      <Section className="bg-white">
        <Heading title={t('contact.fleetTitle')} text={t('contact.fleetText')} />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {fleetPlans.map(([Icon, titleKey, textKey], idx) => (
            <Reveal key={titleKey} delay={idx * 90}>
              <div className="flex h-full flex-col pt-2">
                <ScrollRule className="mb-5 w-12" />
                <span className="inline-flex size-10 items-center justify-center rounded-full border border-line bg-ground text-navy">
                  <Icon size={18} aria-hidden />
                </span>
                <h3 className="mt-4 text-lg font-semibold text-navy sm:mt-5 sm:text-xl">{t(titleKey)}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted sm:mt-2.5">{t(textKey)}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section>
        <Heading title={t('contact.reviewsTitle')} text={t('home.quotesText')} />
        <ScrollScale>
          <div className="grid gap-5 sm:gap-6 lg:grid-cols-3">
            {quotes.map(([qKey, whoKey], idx) => (
              <Reveal key={whoKey} delay={idx * 90} className={`h-full ${idx === 1 ? 'lg:pt-6' : ''}`}>
                <figure className="flex h-full flex-col justify-between rounded-2xl border border-line bg-white p-6 shadow-xs sm:rounded-3xl sm:p-8">
                  <div>
                    <span aria-hidden className="block font-serif text-4xl leading-none font-medium text-yellow-dark sm:text-5xl">“</span>
                    <blockquote className="-mt-1.5 font-serif text-[20px] leading-snug font-medium italic text-navy sm:-mt-2 sm:text-[23px]">
                      {t(qKey)}”
                    </blockquote>
                  </div>
                  <figcaption className="mt-5 border-t border-line pt-4 text-sm font-medium text-muted sm:mt-6">
                    {t(whoKey)}
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </ScrollScale>
      </Section>

      <Section className="bg-white">
        <Heading title={t('home.talkTitle')} text={t('home.talkText')} />
        <ContactBlock />
      </Section>

      <EmergencyBand />
    </>
  );
}
