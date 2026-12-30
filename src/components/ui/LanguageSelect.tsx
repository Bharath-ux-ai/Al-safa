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

  return (
    <div className={`relative inline-flex items-center ${className}`}>
      <Languages
        size={compact ? 15 : 17}
        aria-hidden
        className={`pointer-events-none absolute start-2.5 ${dark ? 'text-white/75' : 'text-muted'}`}
      />
      <select
        aria-label={t('lang.choose')}
        value={language}
        onChange={(e) => setLanguage(e.target.value as Language)}
        className={`appearance-none rounded-md border font-medium transition-colors ${
          compact ? 'h-8 ps-8 pe-7 text-sm' : 'h-10 w-full ps-9 pe-8 text-[15px]'
        } ${
          dark
            ? 'border-white/20 bg-white/10 text-white hover:bg-white/15 [&_option]:bg-navy [&_option]:text-white'
            : 'border-line bg-white text-navy hover:border-navy/40'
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
