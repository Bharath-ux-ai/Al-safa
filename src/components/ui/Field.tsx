import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { ChevronDown } from 'lucide-react';
import { useI18n } from '@/context/LanguageContext';

const control = 'w-full rounded-lg border bg-white px-3.5 text-base text-navy placeholder:text-muted/70 transition-colors hover:border-navy/40 focus:border-blue disabled:bg-ground disabled:text-muted';
const border = (error?: string) => (error ? 'border-red' : 'border-line');

interface Common { label: string; error?: string; hint?: string; className?: string }

function Shell({ id, label, error, hint, className, children }: Common & { id: string; children: ReactNode }) {
  const { uiError } = useI18n();
  const displayError = uiError(error);
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">{label}</label>
      {children}
      {displayError ? <p id={`${id}-note`} className="mt-1.5 text-sm font-medium text-red">{displayError}</p>
        : hint ? <p id={`${id}-note`} className="mt-1.5 text-sm text-muted">{hint}</p> : null}
    </div>
  );
}
const aria = (id: string, error?: string, hint?: string) => ({
  id, 'aria-invalid': error ? true : undefined, 'aria-describedby': error || hint ? `${id}-note` : undefined,
});

export function Input({ label, error, hint, className, ...rest }: Common & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <Shell {...{ id, label, error, hint, className }}>
      <input {...aria(id, error, hint)} {...rest} className={`${control} ${border(error)} h-12`} />
    </Shell>
  );
}

export function Textarea({ label, error, hint, className, ...rest }: Common & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  return (
    <Shell {...{ id, label, error, hint, className }}>
      <textarea rows={4} {...aria(id, error, hint)} {...rest} className={`${control} ${border(error)} py-3`} />
    </Shell>
  );
}

export function Select({ label, error, hint, className, options, placeholder, ...rest }: Common & SelectHTMLAttributes<HTMLSelectElement> & {
  options: Array<{ value: string; label: string }>; placeholder?: string;
}) {
  const id = useId();
  return (
    <Shell {...{ id, label, error, hint, className }}>
      <div className="relative">
        <select {...aria(id, error, hint)} {...rest} className={`${control} ${border(error)} h-12 appearance-none pe-10`}>
          {placeholder && <option value="" disabled>{placeholder}</option>}
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <ChevronDown size={18} aria-hidden className="pointer-events-none absolute top-1/2 end-3 -translate-y-1/2 text-muted" />
      </div>
    </Shell>
  );
}

export const optionsFrom = <K extends string>(map: Record<K, string>) =>
  (Object.entries(map) as Array<[K, string]>).map(([value, label]) => ({ value, label }));

export function Switch({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} disabled={disabled} onClick={() => onChange(!checked)}
      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors disabled:opacity-50 ${checked ? 'bg-green' : 'bg-[#a9b4c6]'}`}>
      <span className={`absolute top-1 start-1 size-5 rounded-full bg-white transition-transform ${checked ? 'translate-x-5 rtl:-translate-x-5' : ''}`} />
    </button>
  );
}

/** A radio card. Group several inside a fieldset or role="radiogroup". */
export function ChoiceCard({ selected, onSelect, children, className = '' }: { selected: boolean; onSelect: () => void; children: ReactNode; className?: string }) {
  return (
    <button type="button" role="radio" aria-checked={selected} onClick={onSelect}
      className={`rounded-xl border p-4 text-start transition-colors ${selected ? 'border-blue bg-blue-soft ring-1 ring-blue' : 'border-line bg-white hover:border-navy/40'} ${className}`}>
      {children}
    </button>
  );
}
