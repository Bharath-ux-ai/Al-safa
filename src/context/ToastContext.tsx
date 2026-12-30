import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';
import { CircleAlert, CircleCheck, Info, X } from 'lucide-react';
import { useI18n } from './LanguageContext';

type Kind = 'success' | 'error' | 'info';
interface Toast { id: number; text: string; kind: Kind }
const ToastContext = createContext<(text: string, kind?: Kind) => void>(() => {});
const ToastListContext = createContext<{ toasts: Toast[]; dismiss: (id: number) => void }>({ toasts: [], dismiss: () => {} });

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const next = useRef(0);
  const dismiss = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const show = useCallback((text: string, kind: Kind = 'info') => {
    const id = ++next.current;
    setToasts((t) => [...t.slice(-2), { id, text, kind }]);
    setTimeout(() => dismiss(id), kind === 'error' ? 6500 : 4200);
  }, [dismiss]);
  return (
    <ToastContext value={show}>
      <ToastListContext value={{ toasts, dismiss }}>{children}</ToastListContext>
    </ToastContext>
  );
}

const icons = { success: CircleCheck, error: CircleAlert, info: Info };
const colours = { success: 'text-[#5fd3a7]', error: 'text-[#ff9d96]', info: 'text-yellow' };

export function ToastViewport({ position = 'fixed' }: { position?: 'fixed' | 'absolute' }) {
  const { toasts, dismiss } = useContext(ToastListContext);
  const { t } = useI18n();
  return (
    <div role="status" aria-live="polite" className={`${position} pointer-events-none inset-x-3 bottom-20 z-[70] flex flex-col items-center gap-2`}>
      {toasts.map(({ id, text, kind }) => {
        const Icon = icons[kind];
        return (
          <div key={id} className="on-dark pointer-events-auto flex w-full max-w-sm animate-rise items-start gap-3 rounded-xl bg-navy px-4 py-3 text-sm font-medium text-white shadow-pop">
            <Icon size={18} className={`mt-px shrink-0 ${colours[kind]}`} aria-hidden />
            <span className="flex-1">{text}</span>
            <button type="button" aria-label={t('ui.dismiss')} onClick={() => dismiss(id)} className="-m-1 p-1 text-white/60 hover:text-white"><X size={16} /></button>
          </div>
        );
      })}
    </div>
  );
}

export const useToast = () => useContext(ToastContext);
