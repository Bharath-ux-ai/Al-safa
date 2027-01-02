import { useState } from 'react';
import { useI18n } from '@/context/LanguageContext';

export interface Bar { label: string; value: number; hint?: string }

/** Vertical bars with a value readout on hover, focus or tap. */
export function ColumnChart({ data, format, label }: { data: Bar[]; format: (n: number) => string; label: string }) {
  const [active, setActive] = useState<number | null>(null);
  const { t } = useI18n();
  const max = Math.max(1, ...data.map((d) => d.value));
  const step = 10 ** Math.floor(Math.log10(max));
  const top = Math.ceil(max / step) * step;
  const shown = active === null ? null : data[active];
  const every = Math.ceil(data.length / 4);
  return (
    <figure aria-label={label}>
      <p className="tnum h-6 text-sm text-muted" aria-live="polite">
        {shown ? t('chart.shown', { value: format(shown.value), label: shown.label }) : t('chart.highestDay', { value: format(max) })}
      </p>
      <div dir="ltr">
        <div className="relative mt-2 flex h-48 items-end gap-[3px] border-b border-navy/30" onMouseLeave={() => setActive(null)}>
          {[1, 0.5].map((f) => <div key={f} className="pointer-events-none absolute inset-x-0 border-t border-line" style={{ bottom: `${f * 100}%` }}><span className="tnum absolute right-0 bg-white pl-1 text-xs text-muted">{format(top * f)}</span></div>)}
          {data.map((d, i) => (
            <button key={d.label} type="button" aria-label={`${d.label}: ${format(d.value)}`} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onClick={() => setActive(i)} className="relative flex h-full flex-1 items-end">
              <span className={`w-full rounded-t-[3px] transition-colors ${active === i ? 'bg-navy' : 'bg-blue'}`} style={{ height: `${Math.max(d.value ? 1.5 : 0, (d.value / top) * 100)}%` }} />
            </button>
          ))}
        </div>
        <div className="mt-1.5 flex gap-[3px] text-[11px] text-muted" aria-hidden>
          {data.map((d, i) => <span key={d.label} className="flex-1 overflow-visible text-center whitespace-nowrap">{(data.length - 1 - i) % every === 0 ? <span className="inline-block w-0 -translate-x-6">{d.label}</span> : ''}</span>)}
        </div>
      </div>
    </figure>
  );
}

/** Horizontal bars, labelled directly. */
export function BarList({ data, format = String, tone = 'bg-blue' }: { data: Bar[]; format?: (n: number) => string; tone?: string }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <ul className="space-y-3">
      {data.map((d) => (
        <li key={d.label}>
          <div className="flex justify-between gap-3 text-sm"><span className="font-medium">{d.label}{d.hint && <span className="ms-2 font-normal text-muted">{d.hint}</span>}</span><span className="tnum font-semibold">{format(d.value)}</span></div>
          <div className="mt-1 h-2 rounded-full bg-[#e8edf5]"><div className={`h-full rounded-full ${tone}`} style={{ width: `${(d.value / max) * 100}%` }} /></div>
        </li>
      ))}
    </ul>
  );
}
