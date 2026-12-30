import { useState } from 'react';
import { CarFront, Pencil, Plus, Trash2 } from 'lucide-react';
import type { Vehicle, VehicleDetails } from '@/types';
import { Button, ConfirmDialog, EmptyState, Modal, Panel, Plate, Skeleton } from '@/components/ui';
import { VehicleArt } from '@/components/brand/VehicleArt';
import { VehicleFields } from '@/components/booking/VehicleFields';
import { emptyVehicle, vehicleErrors } from '@/components/booking/draft';
import { useCurrentUser } from '@/context/AuthContext';
import { useI18n } from '@/context/LanguageContext';
import { useVehicles } from '@/hooks/data';
import { useAction } from '@/hooks/useAction';
import { services } from '@/services';
import { plateText } from '@/utils/format';
import { hasErrors, normaliseRegistration } from '@/utils/validation';

function VehicleDialog({ vehicle, onClose }: { vehicle: Vehicle | null; onClose: () => void }) {
  const user = useCurrentUser('customer');
  const { busy, run } = useAction();
  const { t } = useI18n();
  const [form, setForm] = useState<VehicleDetails>(vehicle ? { type: vehicle.type, make: vehicle.make, model: vehicle.model, fuel: vehicle.fuel, registration: plateText(vehicle.registration) } : emptyVehicle);
  const [errors, setErrors] = useState<ReturnType<typeof vehicleErrors>>({});
  const save = async () => {
    const found = vehicleErrors(form);
    setErrors(found);
    if (hasErrors(found)) return;
    const saved = await run(() => services.customers.saveVehicle(user.id, { ...form, make: form.make.trim(), model: form.model.trim(), registration: normaliseRegistration(form.registration) }, vehicle?.id), t('account.vehicleSaved'));
    if (saved) onClose();
  };
  return (
    <Modal open onClose={onClose} title={vehicle ? t('account.editVehicle') : t('account.addVehicle')} footer={<><Button variant="outline" onClick={onClose}>{t('ui.cancel')}</Button><Button loading={busy} onClick={save}>{t('account.saveVehicle')}</Button></>}>
      <div className="@container"><VehicleFields value={form} errors={errors} onChange={(p) => { setForm({ ...form, ...p }); setErrors({}); }} /></div>
    </Modal>
  );
}

export function VehicleManager() {
  const user = useCurrentUser('customer');
  const { data } = useVehicles(user.id);
  const [editing, setEditing] = useState<Vehicle | null | undefined>();
  const [removing, setRemoving] = useState<Vehicle | null>(null);
  const { run } = useAction();
  const { t, vehicleTypeLabel, fuelTypeLabel } = useI18n();
  if (!data) return <Skeleton />;
  const add = <Button onClick={() => setEditing(null)}><Plus size={18} aria-hidden />{t('account.addVehicle')}</Button>;
  return (
    <div className="space-y-4">
      {data.length === 0 ? <Panel><EmptyState icon={CarFront} title={t('account.noVehiclesYet')} text={t('account.noVehiclesText')} action={add} /></Panel> : <>
        <div className="grid gap-4 @2xl:grid-cols-2">
          {data.map((v) => (
            <Panel key={v.id} className="p-5">
              <div className="flex items-start justify-between"><VehicleArt type={v.type} className="h-16" />
                <div className="flex"><button type="button" aria-label={t('account.editThing', { name: `${v.make} ${v.model}` })} onClick={() => setEditing(v)} className="grid size-11 place-items-center rounded-lg text-blue hover:bg-blue-soft"><Pencil size={18} /></button><button type="button" aria-label={t('account.removeThing', { name: `${v.make} ${v.model}` })} onClick={() => setRemoving(v)} className="grid size-11 place-items-center rounded-lg text-red hover:bg-red-soft"><Trash2 size={18} /></button></div>
              </div>
              <h3 className="mt-3 text-lg">{v.make} {v.model}</h3>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-muted"><Plate reg={v.registration} />{vehicleTypeLabel(v.type)}, {fuelTypeLabel(v.fuel).toLowerCase()}</div>
            </Panel>
          ))}
        </div>{add}</>}
      {editing !== undefined && <VehicleDialog vehicle={editing} onClose={() => setEditing(undefined)} />}
      <ConfirmDialog open={!!removing} onClose={() => setRemoving(null)} danger title={t('account.removeVehicleTitle')} confirmLabel={t('account.removeVehicleConfirm')} message={t('account.removeVehicleMessage')}
        onConfirm={() => run(() => services.customers.removeVehicle(user.id, removing!.id), t('account.vehicleRemoved'))} />
    </div>
  );
}
