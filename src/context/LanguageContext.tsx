import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type {
  BookingStatus, FuelType, PaymentMethod, PaymentStatus, Role, Service, ServiceCategory,
  Settings, TransactionStatus, VehicleType,
} from '@/types';
import { money } from '@/utils/format';
import type { MessageKey } from '@/i18n/locales/en';
import {
  categoryLabel, categoryShortLabel, createDateFormatters, fuelTypeLabel,
  localizeAreaName, localizeAreaNear, localizeFailureReason, localizeInstrument,
  localizePriceLabel, localizeProblem, localizeService, localizeServiceError,
  localizeServiceName, localizeSettings, localizeTimelineBy, localizeTimelineNote,
  localizeUiError, paymentMethodLabel, paymentStatusLabel, roleLabel,
  statusCustomerLine, statusLabel, translate, txnStatusLabel, vehicleTypeLabel,
  type Vars,
} from '@/i18n/translate';
import { DEFAULT_LANGUAGE, isLanguage, LANGUAGE_META, type Language, type LanguageMeta } from '@/i18n/types';

const STORAGE_KEY = 'alsafa.lang';
const CHANGE_EVENT = 'alsafa:lang-change';

function readStoredLanguage(): Language {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return isLanguage(raw) ? raw : DEFAULT_LANGUAGE;
  } catch {
    return DEFAULT_LANGUAGE;
  }
}

export interface I18nValue {
  language: Language;
  meta: LanguageMeta;
  dir: 'ltr' | 'rtl';
  setLanguage: (lang: Language) => void;
  t: (key: MessageKey, vars?: Vars) => string;
  money: (n: number) => string;
  formatDate: (iso: string | number | Date) => string;
  formatDay: (iso: string | number | Date) => string;
  formatTime: (iso: string | number | Date) => string;
  formatDateTime: (iso: string | number | Date) => string;
  service: (s: Service) => Service;
  serviceName: (serviceId: string, storedName: string) => string;
  areaName: (areaId: string) => string;
  areaNear: (areaId: string, fallback?: string) => string;
  priceLabel: (label: string) => string;
  bookingProblem: (problem: string) => string;
  settingsText: (s: Settings) => Settings;
  timelineBy: (by: string) => string;
  timelineNote: (note?: string) => string | undefined;
  instrument: (inst: string) => string;
  failureReason: (reason?: string) => string | undefined;
  serviceError: (msg: string) => string;
  uiError: (msg?: string) => string | undefined;
  statusLabel: (s: BookingStatus) => string;
  statusCustomerLine: (s: BookingStatus) => string;
  paymentStatusLabel: (s: PaymentStatus) => string;
  txnStatusLabel: (s: TransactionStatus) => string;
  paymentMethodLabel: (m: PaymentMethod) => string;
  roleLabel: (r: Role) => string;
  categoryLabel: (c: ServiceCategory) => string;
  categoryShortLabel: (c: ServiceCategory) => string;
  vehicleTypeLabel: (v: VehicleType) => string;
  fuelTypeLabel: (f: FuelType) => string;
}

const LanguageContext = createContext<I18nValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(readStoredLanguage);

  const setLanguage = useCallback((next: Language) => {
    setLanguageState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage errors in restricted contexts.
    }
    window.dispatchEvent(new CustomEvent<Language>(CHANGE_EVENT, { detail: next }));
  }, []);

  useEffect(() => {
    const onCustom = (e: Event) => {
      const next = (e as CustomEvent<Language>).detail;
      if (isLanguage(next)) setLanguageState(next);
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && isLanguage(e.newValue)) setLanguageState(e.newValue);
    };
    window.addEventListener(CHANGE_EVENT, onCustom);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(CHANGE_EVENT, onCustom);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  useEffect(() => {
    const meta = LANGUAGE_META[language];
    document.documentElement.lang = meta.code;
    document.documentElement.dir = meta.dir;
    document.title = translate(language, 'app.title');
  }, [language]);

  const value = useMemo<I18nValue>(() => {
    const meta = LANGUAGE_META[language];
    const dates = createDateFormatters(language);
    return {
      language,
      meta,
      dir: meta.dir,
      setLanguage,
      t: (key, vars) => translate(language, key, vars),
      money,
      ...dates,
      service: (s) => localizeService(language, s),
      serviceName: (serviceId, storedName) => localizeServiceName(language, serviceId, storedName),
      areaName: (areaId) => localizeAreaName(language, areaId),
      areaNear: (areaId, fallback) => localizeAreaNear(language, areaId, fallback),
      priceLabel: (label) => localizePriceLabel(language, label),
      bookingProblem: (problem) => localizeProblem(language, problem),
      settingsText: (s) => localizeSettings(language, s),
      timelineBy: (by) => localizeTimelineBy(language, by),
      timelineNote: (note) => localizeTimelineNote(language, note),
      instrument: (inst) => localizeInstrument(language, inst),
      failureReason: (reason) => localizeFailureReason(language, reason),
      serviceError: (msg) => localizeServiceError(language, msg),
      uiError: (msg) => localizeUiError(language, msg),
      statusLabel: (s) => statusLabel(language, s),
      statusCustomerLine: (s) => statusCustomerLine(language, s),
      paymentStatusLabel: (s) => paymentStatusLabel(language, s),
      txnStatusLabel: (s) => txnStatusLabel(language, s),
      paymentMethodLabel: (m) => paymentMethodLabel(language, m),
      roleLabel: (r) => roleLabel(language, r),
      categoryLabel: (c) => categoryLabel(language, c),
      categoryShortLabel: (c) => categoryShortLabel(language, c),
      vehicleTypeLabel: (v) => vehicleTypeLabel(language, v),
      fuelTypeLabel: (f) => fuelTypeLabel(language, f),
    };
  }, [language, setLanguage]);

  return <LanguageContext value={value}>{children}</LanguageContext>;
}

export function useI18n(): I18nValue {
  const value = useContext(LanguageContext);
  if (!value) throw new Error('useI18n must be used inside LanguageProvider');
  return value;
}
