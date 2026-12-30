import type {
  Booking, BookingStatus, NewBooking, PaymentMethod, PriceQuote, Role, Service, ServiceCategory,
  Settings, Technician, Transaction, User, Vehicle, VehicleDetails,
} from '@/types';

/**
 * The boundary between screens and data. Screens import only these interfaces through
 * `services`; the mock classes in ./mock can be replaced one at a time with API clients.
 */

export class ServiceError extends Error {}

export interface AuthService {
  currentUser(role: Role): Promise<User | null>;
  login(input: { email: string; password: string; role: Role }): Promise<User>;
  register(input: { name: string; email: string; phone: string; password: string }): Promise<User>;
  logout(role: Role): Promise<void>;
  /** The prototype returns the code so it can be shown on screen. No SMS is sent. */
  requestOtp(userId: string): Promise<{ demoCode: string }>;
  verifyOtp(userId: string, code: string): Promise<User>;
}

export interface CustomerService {
  list(): Promise<User[]>;
  get(id: string): Promise<User | null>;
  updateProfile(id: string, patch: Pick<User, 'name' | 'email' | 'phone'>): Promise<User>;
  listVehicles(customerId?: string): Promise<Vehicle[]>;
  saveVehicle(customerId: string, details: VehicleDetails, id?: string): Promise<Vehicle>;
  removeVehicle(customerId: string, id: string): Promise<void>;
}

export interface TechnicianService {
  list(): Promise<Technician[]>;
  get(id: string): Promise<Technician | null>;
  setAvailability(id: string, available: boolean): Promise<Technician>;
  updateProfile(id: string, patch: { phone: string; areaId: string; skills: ServiceCategory[] }): Promise<Technician>;
}

export interface BookingFilter { customerId?: string; technicianId?: string }

export interface BookingService {
  list(filter?: BookingFilter): Promise<Booking[]>;
  get(id: string): Promise<Booking | null>;
  quote(input: Pick<NewBooking, 'serviceId' | 'timing' | 'scheduledFor'>): Promise<PriceQuote>;
  create(input: NewBooking): Promise<Booking>;
  assign(id: string, technicianId: string): Promise<Booking>;
  advance(id: string, technicianId: string, status: BookingStatus): Promise<Booking>;
  decline(id: string, technicianId: string, reason: string): Promise<Booking>;
  setStatus(id: string, status: BookingStatus): Promise<Booking>;
  cancel(id: string, by: string, reason: string): Promise<Booking>;
}

export interface PaymentInput {
  bookingId: string;
  method: PaymentMethod;
  instrument: string;
  /** Prototype only: which result the simulated gateway should return. */
  simulate: 'success' | 'failure';
}

export interface PaymentService {
  list(filter?: { customerId?: string; bookingId?: string }): Promise<Transaction[]>;
  pay(input: PaymentInput): Promise<Transaction>;
  confirmCash(bookingId: string): Promise<Transaction>;
  refund(transactionId: string): Promise<Transaction>;
}

export interface CatalogService {
  list(): Promise<Service[]>;
  save(input: Omit<Service, 'id'>, id?: string): Promise<Service>;
  setEnabled(id: string, enabled: boolean): Promise<Service>;
  setPrice(id: string, basePrice: number): Promise<Service>;
}

export interface SettingsService {
  get(): Promise<Settings>;
  update(patch: Partial<Settings>): Promise<Settings>;
}

export interface DemoService { reset(): Promise<void> }

/** Tells screens that data changed. A realtime channel would implement this in production. */
export interface ChangeFeed { subscribe(listener: () => void): () => void }

export interface Services {
  auth: AuthService;
  customers: CustomerService;
  technicians: TechnicianService;
  bookings: BookingService;
  payments: PaymentService;
  catalog: CatalogService;
  settings: SettingsService;
  demo: DemoService;
  changes: ChangeFeed;
}
