import { ChevronDown, Languages } from 'lucide-react';
import { useI18n } from '@/context/LanguageContext';
import { LANGUAGE_META, LANGUAGES, type Language } from '@/i18n/types';

export function LanguageSelect({
  variant = 'light',
  compact = false,
  className = '',
}: {
  variant?: 'dark' | 'light';
  compact?: boolean;
  className?: string;
}) {
  const { language, setLanguage, t } = useI18n();
  const dark = variant === 'dark';

  const hasDisplay = /\b(hidden|flex|inline-flex|block|inline-block|grid)\b/.test(className);
  return (
    <div className={`relative items-center ${hasDisplay ? '' : 'inline-flex'} ${className}`}>
      <Languages
        size={compact ? 14 : 16}
        aria-hidden
        className={`pointer-events-none absolute start-3 ${dark ? 'text-white/75' : 'text-navy/60'}`}
      />
      <select
        aria-label={t('lang.choose')}
        value={language}
        onChange={(e) => setLanguage(e.target.value as Language)}
        className={`appearance-none rounded-full border font-medium transition-colors focus-visible:outline-2 focus-visible:outline-yellow-dark ${
          compact ? 'h-9 ps-8 pe-7 text-[13px]' : 'h-10 w-full ps-9 pe-8 text-[15px]'
        } ${
          dark
            ? 'border-white/15 bg-white/[0.08] text-white hover:bg-white/15 [&_option]:bg-navy [&_option]:text-white'
            : 'border-navy/12 bg-white/80 text-navy hover:border-navy/30 hover:bg-white'
        }`}
      >
        {LANGUAGES.map((code) => {
          const m = LANGUAGE_META[code];
          const label = code === 'en' ? m.nativeName : `${m.nativeName} (${m.name})`;
          return (
            <option key={code} value={code}>
              {compact ? m.nativeName : label}
            </option>
          );
        })}
      </select>
      <ChevronDown
        size={14}
        aria-hidden
        className={`pointer-events-none absolute end-2 ${dark ? 'text-white/70' : 'text-muted'}`}
      />
    </div>
  );
}
