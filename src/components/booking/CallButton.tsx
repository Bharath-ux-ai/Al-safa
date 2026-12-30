import { useState } from 'react';
import { Phone } from 'lucide-react';
import { Avatar, Button, Modal, PrototypeNote } from '@/components/ui';
import { useI18n } from '@/context/LanguageContext';
import { phoneText } from '@/utils/format';

/** Shows the number instead of dialling, because demo numbers are not real. */
export function CallButton({ name, phone, label, variant = 'outline', className }: { name: string; phone: string; label?: string; variant?: 'outline' | 'primary' | 'accent' | 'light'; className?: string }) {
  const [open, setOpen] = useState(false);
  const { t } = useI18n();
  return (
    <>
      <Button variant={variant} className={className} onClick={() => setOpen(true)}><Phone size={17} aria-hidden />{label ?? t('call.label')}</Button>
      <Modal open={open} onClose={() => setOpen(false)} title={t('call.title', { name })} footer={<Button onClick={() => setOpen(false)}>{t('ui.done')}</Button>}>
        <div className="flex items-center gap-4"><Avatar name={name} /><div><p className="font-semibold">{name}</p><p dir="ltr" className="tnum w-fit text-xl font-bold">{phoneText(phone)}</p></div></div>
        <PrototypeNote className="mt-4">{t('call.note')}</PrototypeNote>
      </Modal>
    </>
  );
}
