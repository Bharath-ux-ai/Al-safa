import type {
  BookingStatus, FuelType, PaymentMethod, PaymentStatus, Role, ServiceCategory,
  TransactionStatus, VehicleType,
} from '@/types';

export type Tone = 'neutral' | 'blue' | 'yellow' | 'green' | 'red';
interface Meta { label: string; tone: Tone }

export const ROLES: Record<Role, { label: string; home: string; login: string }> = {
  customer: { label: 'Customer', home: '/account', login: '/login' },
  technician: { label: 'Technician', home: '/tech', login: '/tech/login' },
  admin: { label: 'Admin', home: '/admin', login: '/admin/login' },
};

export const BOOKING_STATUS: Record<BookingStatus, Meta & { customerLine: string }> = {
  pending: { label: 'Pending', tone: 'yellow', customerLine: 'Finding a technician near you' },
  assigned: { label: 'Assigned', tone: 'blue', customerLine: 'Waiting for the technician to accept' },
  accepted: { label: 'Accepted', tone: 'blue', customerLine: 'Your technician is getting ready to leave' },
  on_the_way: { label: 'On the way', tone: 'blue', customerLine: 'Your technician is driving to you' },
  arrived: { label: 'Arrived', tone: 'blue', customerLine: 'Your technician has reached you' },
  in_progress: { label: 'In progress', tone: 'blue', customerLine: 'Work on your vehicle is under way' },
  completed: { label: 'Completed', tone: 'green', customerLine: 'The job is done' },
  cancelled: { label: 'Cancelled', tone: 'red', customerLine: 'This booking was cancelled' },
};

/** The happy path, in order. Cancelled sits outside it. */
export const BOOKING_FLOW: BookingStatus[] = [
  'pending', 'assigned', 'accepted', 'on_the_way', 'arrived', 'in_progress', 'completed',
];

export const PAYMENT_STATUS: Record<PaymentStatus, Meta> = {
  unpaid: { label: 'Unpaid', tone: 'yellow' },
  cash_due: { label: 'Cash to collect', tone: 'yellow' },
  paid: { label: 'Paid', tone: 'green' },
  refunded: { label: 'Refunded', tone: 'neutral' },
};

export const TRANSACTION_STATUS: Record<TransactionStatus, Meta> = {
  success: { label: 'Successful', tone: 'green' },
  failed: { label: 'Failed', tone: 'red' },
  pending: { label: 'Awaiting cash', tone: 'yellow' },
  refunded: { label: 'Refunded', tone: 'neutral' },
};

export const PAYMENT_METHOD: Record<PaymentMethod, string> = {
  upi: 'UPI', card: 'Card', cash: 'Cash',
};

export const SERVICE_CATEGORY: Record<ServiceCategory, string> = {
  towing: 'Towing', battery: 'Battery', tyre: 'Tyre', fuel: 'Fuel',
  breakdown: 'Breakdown repair', lockout: 'Lockout', general: 'General assistance',
};

export const VEHICLE_TYPE: Record<VehicleType, string> = {
  hatchback: 'Hatchback', sedan: 'Sedan', suv: 'SUV', motorcycle: 'Motorcycle or scooter',
  auto: 'Auto rickshaw', van: 'Van or light commercial',
};

export const FUEL_TYPE: Record<FuelType, string> = {
  petrol: 'Petrol', diesel: 'Diesel', cng: 'CNG', electric: 'Electric',
};

export const DEMO_PASSWORD = 'Demo@247';
export const DEMO_OTP = '247247';
export const DEMO_ACCOUNTS: Record<Role, { email: string; name: string }> = {
  customer: { email: 'customer@alsafa.demo', name: 'Ananya Rao' },
  technician: { email: 'technician@alsafa.demo', name: 'Imran Pasha' },
  admin: { email: 'admin@alsafa.demo', name: 'Farah Khan' },
};

/** Real seconds one simulated drive takes on the tracking screen. */
export const SIMULATED_DRIVE_SECONDS = 90;
