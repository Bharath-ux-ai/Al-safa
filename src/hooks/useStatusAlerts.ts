import { useEffect, useRef } from 'react';
import type { Booking, Role } from '@/types';
import { useI18n } from '@/context/LanguageContext';
import { useToast } from '@/context/ToastContext';
import { useBookings } from './data';

/** In-app messages when someone else moves a booking. Stands in for push notifications. */
export function useStatusAlerts(role: Role, userId?: string) {
  const { data } = useBookings(role === 'customer' ? { customerId: userId } : role === 'technician' ? { technicianId: userId } : {});
  const seen = useRef<Map<string, Booking['status']> | null>(null);
  const toast = useToast();
  const { t, serviceName, areaName, statusCustomerLine } = useI18n();
  useEffect(() => {
    if (!data) return;
    const before = seen.current;
    seen.current = new Map(data.map((b) => [b.id, b.status]));
    if (!before) return;
    for (const b of data) {
      const was = before.get(b.id);
      if (was === b.status) continue;
      const svc = serviceName(b.serviceId, b.serviceName);
      const area = areaName(b.location.areaId);
      if (role === 'customer' && was && b.status !== 'cancelled') {
        toast(t('alerts.customer', { service: svc, line: statusCustomerLine(b.status).toLowerCase() }));
      }
      if (role === 'technician' && b.status === 'assigned') toast(t('alerts.techNew', { service: svc, area }));
      if (role === 'technician' && was && b.status === 'cancelled') toast(t('alerts.techCancelled', { id: b.id }));
      if (role === 'admin' && !was) toast(t('alerts.adminNew', { service: svc, area }));
      if (role === 'admin' && was && b.status === 'pending') toast(t('alerts.adminRejected', { id: b.id }), 'error');
    }
  }, [data, role, toast, t, serviceName, areaName, statusCustomerLine]);
}
