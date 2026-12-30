import type { FuelType, VehicleDetails, VehicleType } from '@/types';
import { Input, Select } from '@/components/ui';
import { useI18n } from '@/context/LanguageContext';
import { plateText } from '@/utils/format';
import { normaliseRegistration } from '@/utils/validation';

const VEHICLE_TYPES: VehicleType[] = ['hatchback', 'sedan', 'suv', 'motorcycle', 'auto', 'van'];
const FUEL_TYPES: FuelType[] = ['petrol', 'diesel', 'cng', 'electric'];

export function VehicleFields({ value, onChange, errors }: {
  value: VehicleDetails; onChange: (patch: Partial<VehicleDetails>) => void; errors: Partial<Record<'make' | 'model' | 'registration', string>>;
}) {
  const { t, vehicleTypeLabel, fuelTypeLabel } = useI18n();
  return (
    <div className="grid gap-4 @md:grid-cols-2">
      <Select label={t('booking.vehicleType')} options={VEHICLE_TYPES.map((v) => ({ value: v, label: vehicleTypeLabel(v) }))} value={value.type} onChange={(e) => onChange({ type: e.target.value as VehicleType })} />
      <Select label={t('booking.vehicleFuel')} options={FUEL_TYPES.map((f) => ({ value: f, label: fuelTypeLabel(f) }))} value={value.fuel} onChange={(e) => onChange({ fuel: e.target.value as FuelType })} />
      <Input label={t('booking.vehicleMake')} placeholder={t('booking.vehicleMakePlaceholder')} value={value.make} error={errors.make} onChange={(e) => onChange({ make: e.target.value })} />
      <Input label={t('booking.vehicleModel')} placeholder={t('booking.vehicleModelPlaceholder')} value={value.model} error={errors.model} onChange={(e) => onChange({ model: e.target.value })} />
      <Input className="@md:col-span-2" label={t('booking.vehicleReg')} placeholder={t('booking.vehicleRegPlaceholder')} autoCapitalize="characters" value={value.registration} error={errors.registration}
        onChange={(e) => onChange({ registration: e.target.value.toUpperCase() })} onBlur={() => onChange({ registration: plateText(normaliseRegistration(value.registration)) })} />
    </div>
  );
}
