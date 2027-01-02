import { describe, expect, it } from 'vitest';
import { AREAS } from '@/data/areas';
import { DEFAULT_SETTINGS } from '@/data/seed';
import { SEED_SERVICES } from '@/data/services';
import { en, type MessageKey } from './locales/en';
import {
  LOCALE_MESSAGES, localizeAreaName, localizeProblem, localizeService,
  localizeServiceError, localizeSettings, localizeTimelineNote, localizeUiError,
  translate,
} from './translate';
import { LANGUAGE_META, LANGUAGES } from './types';

const placeholders = (text: string) => [...text.matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]).sort();

describe('i18n locales', () => {
  const keys = Object.keys(en) as MessageKey[];

  it('includes English, Hindi, Kannada, Telugu, Malayalam, Tamil, Arabic and Urdu', () => {
    expect(LANGUAGES).toEqual(['en', 'hi', 'kn', 'te', 'ml', 'ta', 'ar', 'ur']);
    expect(LANGUAGE_META.ar.dir).toBe('rtl');
    expect(LANGUAGE_META.ur.dir).toBe('rtl');
    for (const code of ['en', 'hi', 'kn', 'te', 'ml', 'ta'] as const) {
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

  it('interpolates variables, isolates RTL variables, and translates services and areas', () => {
    for (const lang of LANGUAGES) {
      const msg = translate(lang, 'booking.stepOf', { current: 2, total: 7 });
      expect(msg).not.toContain('{{');
      if (LANGUAGE_META[lang].dir === 'rtl') expect(msg).toContain('\u20682\u2069');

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

  it('translates seed problems, default settings, timeline notes, and errors cleanly', () => {
    expect(localizeProblem('hi', en['seedProblem.1'])).toBe(LOCALE_MESSAGES.hi['seedProblem.1']);
    expect(localizeProblem('ta', 'Emergency: The battery is dead')).toContain(LOCALE_MESSAGES.ta['svc.svc-battery.symptom']);
    expect(localizeSettings('kn', DEFAULT_SETTINGS).address).toBe(LOCALE_MESSAGES.kn['settings.defaultAddress']);
    expect(localizeTimelineNote('ml', 'Rejected: Too far away')).toContain(LOCALE_MESSAGES.ml['tech.rejectReason1']);
    expect(localizeTimelineNote('hi', 'The problem is solved')).toBe(LOCALE_MESSAGES.hi['cancel.reason1']);
    expect(localizeServiceError('ta', 'Email or password is incorrect.')).not.toBe('Email or password is incorrect.');
    expect(localizeServiceError('ar', 'This is a customer account. Use the customer login.')).not.toContain('This is a');
    expect(localizeUiError('kn', 'Enter a full name.')).not.toBe('Enter a full name.');
    expect(localizeUiError('ur', 'Enter a whole number up to 100.')).toContain('100');
  });
});
