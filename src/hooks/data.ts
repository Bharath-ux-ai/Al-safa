import { services } from '@/services';
import type { BookingFilter } from '@/services/contracts';
import { useQuery } from './useQuery';

export const useBookings = (f: BookingFilter = {}) =>
  useQuery(() => services.bookings.list(f), [f.customerId, f.technicianId]);
export const useBooking = (id?: string) =>
  useQuery(() => (id ? services.bookings.get(id) : Promise.resolve(null)), [id]);
export const useTechnicians = () => useQuery(() => services.technicians.list());
export const useTechnician = (id?: string) =>
  useQuery(() => (id ? services.technicians.get(id) : Promise.resolve(null)), [id]);
export const useCustomers = () => useQuery(() => services.customers.list());
export const useVehicles = (customerId?: string) =>
  useQuery(() => services.customers.listVehicles(customerId), [customerId]);
export const useCatalog = () => useQuery(() => services.catalog.list());
export const useSettings = () => useQuery(() => services.settings.get());
export const useTransactions = (f: { customerId?: string; bookingId?: string } = {}) =>
  useQuery(() => services.payments.list(f), [f.customerId, f.bookingId]);
