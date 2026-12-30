import { CalendarClock, LocateFixed, Siren } from 'lucide-react';
import { Button, ChoiceCard, Input, Select, Textarea } from '@/components/ui';
import { useI18n } from '@/context/LanguageContext';
import { AREAS, areaById } from '@/data/areas';
import { useToast } from '@/context/ToastContext';
import type { MessageKey } from '@/i18n/locales/en';
import { toLocalInput } from '@/utils/format';
import type { StepProps } from './shared';

export function ContactStep({ draft, update, errors }: StepProps) {
  const { t } = useI18n();
  const set = (patch: Partial<typeof draft.contact>) => update({ contact: { ...draft.contact, ...patch } });
  return (
    <div className="grid gap-4 @md:grid-cols-2">
      <Input className="@md:col-span-2" label={t('contact.nameLabel')} autoComplete="name" value={draft.contact.name} error={errors.name} onChange={(e) => set({ name: e.target.value })} />
      <Input label={t('auth.mobile')} type="tel" autoComplete="tel" value={draft.contact.phone} error={errors.phone} hint={t('booking.contactPhoneHint')} onChange={(e) => set({ phone: e.target.value })} />
      <Input label={t('auth.email')} type="email" autoComplete="email" value={draft.contact.email} error={errors.email} onChange={(e) => set({ email: e.target.value })} />
    </div>
  );
}

export function LocationStep({ draft, update, errors }: StepProps) {
  const toast = useToast();
  const { t, areaName, areaNear } = useI18n();
  const useSample = () => {
    update({ areaId: 'indiranagar', address: '100 Feet Road, near 12th Main', landmark: 'Opposite the metro pillar' });
    toast(t('booking.sampleLocationToast'));
  };
  const currentArea = areaById(draft.areaId);
  return (
    <div className="grid gap-4">
      <Button variant="outline" onClick={useSample}><LocateFixed size={18} aria-hidden />{t('booking.useSampleLocation')}</Button>
      <Select label={t('booking.areaLabel')} placeholder={t('booking.chooseArea')} value={draft.areaId} error={errors.areaId} onChange={(e) => update({ areaId: e.target.value })}
        options={[...AREAS].map((a) => ({ value: a.id, label: areaName(a.id) })).sort((a, b) => a.label.localeCompare(b.label))} />
      <Input label={t('booking.streetLabel')} placeholder={currentArea ? areaNear(currentArea.id, currentArea.near) : '100 Feet Road'} value={draft.address} error={errors.address} onChange={(e) => update({ address: e.target.value })} />
      <Input label={t('booking.landmarkLabel')} placeholder={t('booking.landmarkPlaceholder')} value={draft.landmark} onChange={(e) => update({ landmark: e.target.value })} />
    </div>
  );
}

export function TimingStep({ draft, update, errors }: StepProps) {
  const { t } = useI18n();
  return (
    <div className="grid gap-4">
      <div role="radiogroup" aria-label={t('booking.timingAria')} className="grid gap-2.5 @md:grid-cols-2">
        <ChoiceCard selected={draft.timing === 'immediate'} onSelect={() => update({ timing: 'immediate' })}><Siren className="mb-2 text-blue" aria-hidden /><b className="block">{t('booking.asap')}</b><span className="text-sm text-muted">{t('booking.asapHint')}</span></ChoiceCard>
        <ChoiceCard selected={draft.timing === 'scheduled'} onSelect={() => update({ timing: 'scheduled', scheduledFor: draft.scheduledFor || toLocalInput(new Date(Date.now() + 3 * 3_600_000)) })}><CalendarClock className="mb-2 text-blue" aria-hidden /><b className="block">{t('booking.pickTime')}</b><span className="text-sm text-muted">{t('booking.pickTimeHint')}</span></ChoiceCard>
      </div>
      {draft.timing === 'scheduled' && <Input label={t('booking.dateAndTime')} type="datetime-local" min={toLocalInput(new Date())} value={draft.scheduledFor} error={errors.scheduledFor} onChange={(e) => update({ scheduledFor: e.target.value })} />}
    </div>
  );
}

const quickKeys: MessageKey[] = ['booking.quick.1', 'booking.quick.2', 'booking.quick.3', 'booking.quick.4', 'booking.quick.5', 'booking.quick.6'];

export function ProblemStep({ draft, update, errors }: StepProps) {
  const { t } = useI18n();
  return (
    <div>
      <Textarea label={t('booking.describeProblem')} maxLength={400} placeholder={t('booking.problemPlaceholder')} value={draft.problem} error={errors.problem} onChange={(e) => update({ problem: e.target.value })} />
      <div className="mt-3 flex flex-wrap gap-2">
        {quickKeys.map((k) => {
          const q = t(k);
          return <Button key={k} size="sm" variant="outline" onClick={() => update({ problem: draft.problem ? `${draft.problem.trim().replace(/[.]?$/, '.')} ${q}.` : `${q}.` })}>{q}</Button>;
        })}
      </div>
    </div>
  );
}
