import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useI18n } from '@/context/LanguageContext';
import { useOverlay } from '@/context/OverlayContext';
import { Button } from './Button';

export function Modal({ open, onClose, title, children, footer, wide }: {
  open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode; wide?: boolean;
}) {
  const { root, position, contained } = useOverlay();
  const panel = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const close = useRef(onClose);
  close.current = onClose;
  const { t } = useI18n();

  useEffect(() => {
    if (!open) return;
    const before = document.activeElement as HTMLElement | null;
    panel.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopPropagation(); close.current(); }
      if (e.key !== 'Tab' || !panel.current) return;
      const items = [...panel.current.querySelectorAll<HTMLElement>('button:not(:disabled),a[href],input:not(:disabled),select,textarea')];
      const first = items[0]; const last = items.at(-1);
      if (e.shiftKey && (document.activeElement === first || document.activeElement === panel.current)) { e.preventDefault(); last?.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
    };
    document.addEventListener('keydown', onKey);
    if (!contained) document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      before?.focus?.();
    };
  }, [open, contained]);

  if (!open) return null;
  return createPortal(
    <div className={`${position} inset-0 z-[60] flex justify-center bg-navy/60 ${contained ? 'items-end' : 'items-end sm:items-center sm:p-6'}`}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={panel} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}
        className={`flex max-h-[88%] w-full animate-sheet flex-col rounded-t-2xl bg-white shadow-pop outline-none ${contained ? '' : `sm:rounded-2xl ${wide ? 'sm:max-w-2xl' : 'sm:max-w-md'}`}`}>
        <div className="flex items-center justify-between gap-4 border-b border-line py-3 pe-3 ps-5">
          <h2 id={titleId} className="text-lg">{title}</h2>
          <button type="button" aria-label={t('ui.close')} onClick={onClose} className="grid size-10 place-items-center rounded-lg text-muted hover:bg-ground hover:text-navy"><X size={20} /></button>
        </div>
        <div className="overflow-y-auto p-5">{children}</div>
        {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-line px-5 py-4">{footer}</div>}
      </div>
    </div>, root);
}

export type ReasonOption = string | { value: string; label: string };

/** Confirmation with an optional choice of reasons. */
export function ConfirmDialog({ open, onClose, onConfirm, title, message, confirmLabel, cancelLabel, danger, reasons }: {
  open: boolean; onClose: () => void; onConfirm: (reason: string) => unknown; title: string; message: ReactNode;
  confirmLabel: string; cancelLabel?: string; danger?: boolean; reasons?: ReasonOption[];
}) {
  const { t } = useI18n();
  const normalized = reasons?.map((r) => (typeof r === 'string' ? { value: r, label: r } : r));
  const firstValue = normalized?.[0]?.value ?? '';
  const [busy, setBusy] = useState(false);
  const [reason, setReason] = useState(firstValue);

  useEffect(() => {
    if (!normalized?.length) { setReason(''); return; }
    if (open || !normalized.some((r) => r.value === reason)) setReason(normalized[0]!.value);
  }, [open, firstValue]);

  const confirm = async () => {
    setBusy(true);
    try { await onConfirm(reason); onClose(); } finally { setBusy(false); }
  };
  return (
    <Modal open={open} onClose={onClose} title={title} footer={<>
      <Button variant="outline" onClick={onClose}>{cancelLabel ?? t('ui.goBack')}</Button>
      <Button variant={danger ? 'danger' : 'primary'} loading={busy} onClick={confirm}>{confirmLabel}</Button>
    </>}>
      <div className="text-[15px] leading-relaxed text-muted">{message}</div>
      {normalized && (
        <fieldset className="mt-4 space-y-1">
          <legend className="mb-1 text-sm font-semibold">{t('ui.reason')}</legend>
          {normalized.map((r) => (
            <label key={r.value} className="flex min-h-10 cursor-pointer items-center gap-3 text-[15px]">
              <input type="radio" name="reason" className="size-4 shrink-0 accent-blue" checked={reason === r.value} onChange={() => setReason(r.value)} />{r.label}
            </label>
          ))}
        </fieldset>
      )}
    </Modal>
  );
}
