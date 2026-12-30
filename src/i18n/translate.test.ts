import { describe, expect, it } from 'vitest';
import { AREAS } from '@/data/areas';
import { SEED_SERVICES } from '@/data/services';
import { en, type MessageKey } from './locales/en';
import {
  LOCALE_MESSAGES, localizeAreaName, localizeService, localizeServiceError,
  localizeUiError, translate,
} from './translate';
import { LANGUAGE_META, LANGUAGES } from './types';

const placeholders = (text: string) => [...text.matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]).sort();

describe('i18n locales', () => {
  const keys = Object.keys(en) as MessageKey[];

  it('includes English plus Kannada, Telugu, Malayalam, Tamil, Arabic and Urdu', () => {
    expect(LANGUAGES).toEqual(['en', 'kn', 'te', 'ml', 'ta', 'ar', 'ur']);
    expect(LANGUAGE_META.ar.dir).toBe('rtl');
    expect(LANGUAGE_META.ur.dir).toBe('rtl');
    for (const code of ['en', 'kn', 'te', 'ml', 'ta'] as const) {
      expect(LANGUAGE_META[code].dir).toBe('ltr');
    }
  });

  it('defines non-empty translations and matching placeholders for every key', () => {
    for (const lang of LANGUAGES) {
      const dict = LOCALE_MESSAGES[lang];
      for (const key of keys) {
        expect(dict[key], `${lang}:${key}`).toBeTruthy();
        expect(placeholders(dict[key]), `${lang}:${key} placeholders`).toEqual(placeholders(en[key]));
      }
    }
  });

  it('interpolates variables and translates seed services and areas', () => {
    for (const lang of LANGUAGES) {
      expect(translate(lang, 'booking.stepOf', { current: 2, total: 7 })).not.toContain('{{');
      for (const svc of SEED_SERVICES) {
        const localized = localizeService(lang, svc);
        expect(localized.name).toBeTruthy();
        expect(localized.symptom).toBeTruthy();
        expect(localized.includes).toHaveLength(svc.includes.length);
      }
      for (const area of AREAS) {
        expect(localizeAreaName(lang, area.id)).not.toBe(lang === 'en' ? '' : area.id);
      }
    }
  });

  it('translates known service and UI errors while keeping English intact', () => {
    expect(localizeServiceError('ta', 'Email or password is incorrect.')).not.toBe('Email or password is incorrect.');
    expect(localizeServiceError('ar', 'This is a customer account. Use the customer login.')).not.toContain('This is a');
    expect(localizeUiError('kn', 'Enter a full name.')).not.toBe('Enter a full name.');
    expect(localizeUiError('ur', 'Enter a whole number up to 100.')).toContain('100');
  });
});
