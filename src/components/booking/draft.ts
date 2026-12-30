import type { FuelType, NewBooking, ServiceLocation, User, VehicleDetails, VehicleType } from '@/types';
import { areaById } from '@/data/areas';
import { check, collect, normalisePhone, normaliseRegistration, type Errors } from '@/utils/validation';

export const STEPS = ['service', 'vehicle', 'contact', 'location', 'timing', 'problem', 'review'] as const;
export type Step = (typeof STEPS)[number];
export const STEP_TITLE: Record<Step, string> = {
  service: 'What do you need?', vehicle: 'Which vehicle?', contact: 'Who should we call?', location: 'Where is the vehicle?',
  timing: 'When should we come?', problem: 'What happened?', review: 'Check and confirm',
};

export interface Draft {
  serviceId: string;
  vehicleId: string;
  vehicle: { type: VehicleType; make: string; model: string; registration: string; fuel: FuelType };
  contact: { name: string; phone: string; email: string };
  areaId: string;
  address: string;
  landmark: string;
  timing: 'immediate' | 'scheduled';
  scheduledFor: string;
  problem: string;
}

export const emptyVehicle: VehicleDetails = { type: 'hatchback', make: '', model: '', registration: '', fuel: 'petrol' };
export const newDraft = (user: User): Draft => ({
  serviceId: '', vehicleId: '', vehicle: emptyVehicle,
  contact: { name: user.name, phone: user.phone, email: user.email },
  areaId: '', address: '', landmark: '', timing: 'immediate', scheduledFor: '', problem: '',
});

export type DraftErrors = Errors<Record<'serviceId' | 'make' | 'model' | 'registration' | 'name' | 'phone' | 'email' | 'areaId' | 'address' | 'scheduledFor' | 'problem', string>>;

export const vehicleErrors = (v: VehicleDetails) => collect<Record<'make' | 'model' | 'registration', string>>({
  make: check.required(v.make, 'the make'), model: check.required(v.model, 'the model'), registration: check.registration(v.registration),
});

export function stepErrors(step: Step, d: Draft): DraftErrors {
  switch (step) {
    case 'service': return collect({ serviceId: d.serviceId ? undefined : 'Choose a service to continue.' });
    case 'vehicle': return vehicleErrors(d.vehicle);
    case 'contact': return collect({ name: check.name(d.contact.name), phone: check.phone(d.contact.phone), email: check.email(d.contact.email) });
    case 'location': return collect({ areaId: d.areaId ? undefined : 'Choose an area.', address: check.required(d.address, 'a street or building') });
    case 'timing': {
      if (d.timing === 'immediate') return {};
      const at = Date.parse(d.scheduledFor);
      if (!at) return { scheduledFor: 'Choose a date and time.' };
      if (at < Date.now() + 30 * 60_000) return { scheduledFor: 'Choose a time at least 30 minutes from now.' };
      if (at > Date.now() + 30 * 86_400_000) return { scheduledFor: 'Choose a date within the next 30 days.' };
      return {};
    }
    case 'problem': return collect({ problem: d.problem.trim().length < 5 ? 'Add a few words so the technician brings the right tools.' : undefined });
    case 'review': return {};
  }
}

export const firstInvalidStep = (d: Draft) => STEPS.find((s) => Object.keys(stepErrors(s, d)).length > 0);

export function toBooking(d: Draft, customerId: string): NewBooking {
  const area = areaById(d.areaId)!;
  const location: ServiceLocation = { areaId: area.id, address: d.address.trim(), lat: area.lat, lng: area.lng, ...(d.landmark.trim() ? { landmark: d.landmark.trim() } : {}) };
  return {
    customerId, serviceId: d.serviceId, location, timing: d.timing, problem: d.problem.trim(),
    contact: { name: d.contact.name.trim(), email: d.contact.email.trim(), phone: normalisePhone(d.contact.phone) },
    vehicle: { ...d.vehicle, make: d.vehicle.make.trim(), model: d.vehicle.model.trim(), registration: normaliseRegistration(d.vehicle.registration) },
    ...(d.timing === 'scheduled' ? { scheduledFor: new Date(d.scheduledFor).toISOString() } : {}),
  };
}
