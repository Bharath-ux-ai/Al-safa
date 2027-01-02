import { useState } from 'react';
import type { Booking } from '@/types';
import { Button, ConfirmDialog, type ReasonOption } from '@/components/ui';
import { useI18n } from '@/context/LanguageContext';
import { useAction } from '@/hooks/useAction';
import { services } from '@/services';

export function CancelBooking({ booking, by, reasons, className }: { booking: Booking; by: string; reasons: ReasonOption[]; className?: string }) {
  const [open, setOpen] = useState(false);
  const { run } = useAction();
  const { t, serviceName } = useI18n();
  return (
    <>
      <Button variant="outline" className={`text-red ${className ?? ''}`} onClick={() => setOpen(true)}>{t('cancel.button')}</Button>
      <ConfirmDialog open={open} onClose={() => setOpen(false)} danger title={t('cancel.title')} confirmLabel={t('cancel.confirm')} cancelLabel={t('cancel.keep')} reasons={reasons}
        message={t('cancel.message', { service: serviceName(booking.serviceId, booking.serviceName), id: booking.id })}
        onConfirm={(reason) => run(() => services.bookings.cancel(booking.id, by, reason), t('cancel.toast'))} />
    </>
  );
}

export const useCustomerCancelReasons = (): ReasonOption[] => {
  const { t } = useI18n();
  return [
    { value: 'The problem is solved', label: t('cancel.reason1') },
    { value: 'I found other help', label: t('cancel.reason2') },
    { value: 'Booked by mistake', label: t('cancel.reason3') },
    { value: 'The wait is too long', label: t('cancel.reason4') },
  ];
};
