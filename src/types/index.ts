/** Domain types. No DOM or React imports, so a future React Native app can share this file. */

export type Role = 'customer' | 'technician' | 'admin';

export interface User {
  id: string;
  role: Role;
  name: string;
  email: string;
  phone: string;
  phoneVerified: boolean;
  createdAt: string;
}

export type ServiceCategory =
  | 'towing' | 'battery' | 'tyre' | 'fuel' | 'breakdown' | 'lockout' | 'general';

export type VehicleType = 'hatchback' | 'sedan' | 'suv' | 'motorcycle' | 'auto' | 'van';
export type FuelType = 'petrol' | 'diesel' | 'cng' | 'electric';

export interface Vehicle {
  id: string;
  customerId: string;
  type: VehicleType;
  make: string;
  model: string;
  registration: string;
  fuel: FuelType;
}

export type VehicleDetails = Omit<Vehicle, 'id' | 'customerId'>;

export interface Service {
  id: string;
  category: ServiceCategory;
  name: string;
  /** What a stranded driver would say: "My battery is dead". */
  symptom: string;
  description: string;
  includes: string[];
  basePrice: number;
  enabled: boolean;
}

export interface Technician {
  id: string;
  name: string;
  email: string;
  phone: string;
  areaId: string;
  available: boolean;
  skills: ServiceCategory[];
  vanRegistration: string;
  joinedAt: string;
}

export type BookingStatus =
  | 'pending' | 'assigned' | 'accepted' | 'on_the_way' | 'arrived'
  | 'in_progress' | 'completed' | 'cancelled';

export type PaymentStatus = 'unpaid' | 'cash_due' | 'paid' | 'refunded';
export type PaymentMethod = 'upi' | 'card' | 'cash';
export type TransactionStatus = 'success' | 'failed' | 'pending' | 'refunded';

export interface GeoPoint { lat: number; lng: number }

export interface ServiceLocation extends GeoPoint {
  areaId: string;
  address: string;
  landmark?: string;
}

export interface PriceLine { label: string; amount: number }
export interface PriceQuote {
  lines: PriceLine[];
  subtotal: number;
  gst: number;
  total: number;
}

export interface TimelineEntry {
  status: BookingStatus;
  at: string;
  by: string;
  note?: string;
}

export interface Booking {
  id: string;
  customerId: string;
  contact: { name: string; phone: string; email: string };
  serviceId: string;
  serviceName: string;
  serviceCategory: ServiceCategory;
  vehicle: VehicleDetails;
  location: ServiceLocation;
  timing: 'immediate' | 'scheduled';
  scheduledFor?: string;
  problem: string;
  status: BookingStatus;
  technicianId?: string;
  declinedBy: string[];
  timeline: TimelineEntry[];
  price: PriceQuote;
  paymentStatus: PaymentStatus;
  /** Technician share, fixed when the job completes. */
  payout?: number;
  createdAt: string;
}

export interface NewBooking {
  customerId: string;
  contact: Booking['contact'];
  serviceId: string;
  vehicle: VehicleDetails;
  location: ServiceLocation;
  timing: Booking['timing'];
  scheduledFor?: string;
  problem: string;
}

export interface Transaction {
  id: string;
  bookingId: string;
  customerId: string;
  customerName: string;
  amount: number;
  method: PaymentMethod;
  /** Masked label only. Real instrument details are never stored. */
  instrument: string;
  status: TransactionStatus;
  failureReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Settings {
  businessName: string;
  supportPhone: string;
  supportEmail: string;
  address: string;
  acceptingBookings: boolean;
  priorityFee: number;
  nightSurchargePct: number;
  gstPct: number;
  payoutPct: number;
}
