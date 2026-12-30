import { ChoiceCard, Skeleton } from '@/components/ui';
import { ServiceIcon } from '@/components/brand/ServiceIcon';
import { useI18n } from '@/context/LanguageContext';
import { useCatalog } from '@/hooks/data';
import type { StepProps } from './shared';

export function ServiceStep({ draft, update, errors }: StepProps) {
  const { data } = useCatalog();
  const { t, service, money, uiError } = useI18n();
  if (!data) return <Skeleton />;
  return (
    <>
      <div role="radiogroup" aria-label={t('booking.serviceAria')} className="grid gap-2.5 @lg:grid-cols-2">
        {data.filter((s) => s.enabled).map((raw) => {
          const s = service(raw);
          return (
            <ChoiceCard key={s.id} selected={draft.serviceId === s.id} onSelect={() => update({ serviceId: s.id })}>
              <span className="flex items-start gap-3">
                <ServiceIcon category={s.category} className="mt-0.5 shrink-0 text-blue" />
                <span className="min-w-0 flex-1"><b className="block leading-snug">{s.name}</b><span className="block text-sm text-muted">{s.symptom}</span></span>
                <span className="tnum text-[15px] font-semibold">{money(s.basePrice)}</span>
              </span>
            </ChoiceCard>
          );
        })}
      </div>
      {errors.serviceId && <p role="alert" className="mt-3 text-sm font-medium text-red">{uiError(errors.serviceId)}</p>}
    </>
  );
}
