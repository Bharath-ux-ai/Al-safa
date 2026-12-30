export const LANGUAGES = ['en', 'hi', 'kn', 'te', 'ml', 'ta', 'ar', 'ur'] as const;

export type Language = (typeof LANGUAGES)[number];

export interface LanguageMeta {
  code: Language;
  name: string;
  nativeName: string;
  dir: 'ltr' | 'rtl';
  locale: string;
}

export const DEFAULT_LANGUAGE: Language = 'en';

export const LANGUAGE_META: Record<Language, LanguageMeta> = {
  en: { code: 'en', name: 'English', nativeName: 'English', dir: 'ltr', locale: 'en-IN' },
  hi: { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', dir: 'ltr', locale: 'hi-IN' },
  kn: { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', dir: 'ltr', locale: 'kn-IN' },
  te: { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', dir: 'ltr', locale: 'te-IN' },
  ml: { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', dir: 'ltr', locale: 'ml-IN' },
  ta: { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', dir: 'ltr', locale: 'ta-IN' },
  ar: { code: 'ar', name: 'Arabic', nativeName: 'العربية', dir: 'rtl', locale: 'ar-AE-u-nu-latn' },
  ur: { code: 'ur', name: 'Urdu', nativeName: 'اردو', dir: 'rtl', locale: 'ur-IN-u-nu-latn' },
};

export const isLanguage = (value: unknown): value is Language =>
  typeof value === 'string' && (LANGUAGES as readonly string[]).includes(value);
