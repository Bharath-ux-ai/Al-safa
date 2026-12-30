import type { Vehicle } from '@/types';
import { ChoiceCard, Plate } from '@/components/ui';
import { VehicleArt } from '@/components/brand/VehicleArt';
import { useI18n } from '@/context/LanguageContext';
import { plateText } from '@/utils/format';
import { emptyVehicle } from '../draft';
import { VehicleFields } from '../VehicleFields';
import type { StepProps } from './shared';

export function VehicleStep({ draft, update, errors, vehicles }: StepProps & { vehicles: Vehicle[] }) {
  const { t } = useI18n();
  const choose = (v?: Vehicle) => update(v
    ? { vehicleId: v.id, vehicle: { type: v.type, make: v.make, model: v.model, registration: plateText(v.registration), fuel: v.fuel } }
    : { vehicleId: '', vehicle: emptyVehicle });
  return (
    <>
      {vehicles.length > 0 && (
        <div role="radiogroup" aria-label={t('booking.savedVehiclesAria')} className="mb-5 grid gap-2.5 @lg:grid-cols-2">
          {vehicles.map((v) => (
            <ChoiceCard key={v.id} selected={draft.vehicleId === v.id} onSelect={() => choose(v)}>
              <span className="flex items-center gap-4"><VehicleArt type={v.type} className="h-10 shrink-0" /><span><b className="mb-1 block">{v.make} {v.model}</b><Plate reg={v.registration} /></span></span>
            </ChoiceCard>
          ))}
          <ChoiceCard selected={!draft.vehicleId} onSelect={() => choose()}><b className="block">{t('booking.differentVehicle')}</b><span className="text-sm text-muted">{t('booking.differentVehicleHint')}</span></ChoiceCard>
        </div>
      )}
      {!draft.vehicleId && <VehicleFields value={draft.vehicle} errors={errors} onChange={(p) => update({ vehicle: { ...draft.vehicle, ...p } })} />}
    </>
  );
}
