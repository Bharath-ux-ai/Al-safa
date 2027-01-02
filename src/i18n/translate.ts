import type {
  BookingStatus, FuelType, PaymentMethod, PaymentStatus, Role, Service, ServiceCategory,
  Settings, TransactionStatus, VehicleType,
} from '@/types';
import { SEED_SERVICES } from '@/data/services';
import { ar } from './locales/ar';
import { en, type MessageKey, type Messages } from './locales/en';
import { hi } from './locales/hi';
import { kn } from './locales/kn';
import { ml } from './locales/ml';
import { ta } from './locales/ta';
import { te } from './locales/te';
import { ur } from './locales/ur';
import { DEFAULT_LANGUAGE, LANGUAGE_META, LANGUAGES, type Language } from './types';

export const LOCALE_MESSAGES: Record<Language, Messages> = { en, hi, kn, te, ml, ta, ar, ur };

export type Vars = Record<string, string | number>;

export function translate(lang: Language, key: MessageKey, vars?: Vars): string {
  const template = LOCALE_MESSAGES[lang]?.[key] ?? en[key];
  if (!vars) return template;
  const rtl = LANGUAGE_META[lang]?.dir === 'rtl';
  return template.replace(/\{\{(\w+)\}\}/g, (_, k: string) => {
    if (!(k in vars)) return `{{${k}}}`;
    const v = String(vars[k]);
    return rtl ? `\u2068${v}\u2069` : v;
  });
}

const seedById = new Map(SEED_SERVICES.map((s) => [s.id, s]));

export function localizeService(lang: Language, s: Service): Service {
  const seed = seedById.get(s.id);
  if (!seed || lang === 'en') return s;
  const k = (suffix: string) => `svc.${s.id}.${suffix}` as MessageKey;
  const sameIncludes = s.includes.length === seed.includes.length && s.includes.every((x, i) => x === seed.includes[i]);
  return {
    ...s,
    name: s.name === seed.name ? translate(lang, k('name')) : s.name,
    symptom: s.symptom === seed.symptom ? translate(lang, k('symptom')) : s.symptom,
    description: s.description === seed.description ? translate(lang, k('description')) : s.description,
    includes: sameIncludes ? [translate(lang, k('inc1')), translate(lang, k('inc2')), translate(lang, k('inc3'))] : s.includes,
  };
}

export function localizeServiceName(lang: Language, serviceId: string, storedName: string): string {
  const seed = seedById.get(serviceId);
  if (!seed || lang === 'en' || storedName !== seed.name) return storedName;
  return translate(lang, `svc.${serviceId}.name` as MessageKey);
}

const AREA_IDS = new Set([
  'koramangala', 'indiranagar', 'whitefield', 'electronic-city', 'hsr', 'jayanagar',
  'mg-road', 'hebbal', 'yelahanka', 'marathahalli', 'bellandur', 'malleshwaram',
  'yeshwanthpur', 'banashankari', 'jp-nagar', 'kr-puram', 'kengeri',
]);

export function localizeAreaName(lang: Language, areaId: string): string {
  if (!AREA_IDS.has(areaId)) return areaId;
  return translate(lang, `area.${areaId}.name` as MessageKey);
}

export function localizeAreaNear(lang: Language, areaId: string, fallback = ''): string {
  if (!AREA_IDS.has(areaId)) return fallback;
  return translate(lang, `area.${areaId}.near` as MessageKey);
}

export function localizePriceLabel(lang: Language, label: string): string {
  if (lang === 'en') return label;
  if (label === 'Service charge') return translate(lang, 'price.serviceCharge');
  if (label === 'Immediate dispatch') return translate(lang, 'price.immediateDispatch');
  if (label === 'GST') return translate(lang, 'price.gst');
  const night = /^Night charge \((\d+)%, 10 pm to 6 am\)$/.exec(label);
  if (night) return translate(lang, 'price.nightCharge', { pct: night[1]! });
  return label;
}

const REASON_KEYS: MessageKey[] = [
  'tech.rejectReason1', 'tech.rejectReason2', 'tech.rejectReason3', 'tech.rejectReason4',
  'cancel.reason1', 'cancel.reason2', 'cancel.reason3', 'cancel.reason4',
  'admin.cancelReason1', 'admin.cancelReason2', 'admin.cancelReason3', 'admin.cancelReason4',
];

const REASON_LOOKUP = new Map<string, MessageKey>();
for (const l of LANGUAGES) {
  for (const k of REASON_KEYS) REASON_LOOKUP.set(LOCALE_MESSAGES[l][k], k);
}

const SEED_PROBLEM_KEYS: MessageKey[] = [
  'seedProblem.1', 'seedProblem.2', 'seedProblem.3', 'seedProblem.4', 'seedProblem.5',
  'seedProblem.6', 'seedProblem.7', 'seedProblem.8', 'seedProblem.9', 'seedProblem.10',
  'seedProblem.11', 'seedProblem.12', 'seedProblem.13', 'seedProblem.14',
];
const SEED_PROBLEM_LOOKUP = new Map<string, MessageKey>(SEED_PROBLEM_KEYS.map((k) => [en[k], k]));

const EMERGENCY_LOOKUP = new Map<string, string>();
for (const l of LANGUAGES) {
  for (const svc of SEED_SERVICES) {
    const sym = translate(l, `svc.${svc.id}.symptom` as MessageKey);
    const full = translate(l, 'app.emergencyPrefix', { symptom: sym }).replace(/[\u2068\u2069]/g, '');
    EMERGENCY_LOOKUP.set(full, svc.id);
  }
}

export function localizeProblem(lang: Language, problem: string): string {
  const seedKey = SEED_PROBLEM_LOOKUP.get(problem);
  if (seedKey) return translate(lang, seedKey);
  const emergencySvcId = EMERGENCY_LOOKUP.get(problem.replace(/[\u2068\u2069]/g, ''));
  if (emergencySvcId) {
    const symptom = translate(lang, `svc.${emergencySvcId}.symptom` as MessageKey);
    return translate(lang, 'app.emergencyPrefix', { symptom });
  }
  return problem;
}

export function localizeSettings(lang: Language, s: Settings): Settings {
  if (lang === 'en') return s;
  return {
    ...s,
    businessName: s.businessName === en['settings.defaultBusinessName'] ? translate(lang, 'settings.defaultBusinessName') : s.businessName,
    address: s.address === en['settings.defaultAddress'] ? translate(lang, 'settings.defaultAddress') : s.address,
  };
}

export function localizeTimelineBy(lang: Language, by: string): string {
  if (lang === 'en') return by;
  if (by === 'Dispatch') return translate(lang, 'ui.dispatch');
  return by;
}

export function localizeTimelineNote(lang: Language, note?: string): string | undefined {
  if (!note) return note;
  const reasonKey = REASON_LOOKUP.get(note);
  if (reasonKey) return translate(lang, reasonKey);
  if (lang === 'en') return note;
  if (note === 'Updated by admin') return translate(lang, 'ui.updatedByAdmin');
  const assigned = /^Assigned to (.+)$/.exec(note);
  if (assigned) return translate(lang, 'ui.assignedTo', { name: assigned[1]! });
  const rejected = /^Rejected: (.+)$/.exec(note);
  if (rejected) {
    const raw = rejected[1]!;
    const rk = REASON_LOOKUP.get(raw);
    const reason = rk ? translate(lang, rk) : raw;
    return translate(lang, 'ui.rejectedReason', { reason });
  }
  return note;
}

const INSTRUMENT_KEYS: Record<string, MessageKey> = {
  'Demo UPI app (ananya@demo-upi)': 'payment.instUpi1',
  'Second demo UPI app (safe@demo-upi)': 'payment.instUpi2',
  'Demo credit card ending 0000': 'payment.instCard1',
  'Demo debit card ending 0001': 'payment.instCard2',
  'Demo UPI app': 'payment.instUpiSeed',
  'Cash to technician': 'payment.cashToTech',
};

export function localizeInstrument(lang: Language, instrument: string): string {
  if (lang === 'en') return instrument;
  const key = INSTRUMENT_KEYS[instrument];
  return key ? translate(lang, key) : instrument;
}

export function localizeFailureReason(lang: Language, reason?: string): string | undefined {
  if (!reason || lang === 'en') return reason;
  if (reason === 'Simulated bank decline') return translate(lang, 'payment.simulatedBankDecline');
  return reason;
}

const EXACT_SERVICE_ERRORS: Record<string, MessageKey> = {
  'New bookings are paused right now. Please call us instead.': 'serviceErr.bookingsPaused',
  'Choose a service first.': 'serviceErr.chooseService',
  'That booking no longer exists.': 'serviceErr.bookingNotFound',
  'Technician not found.': 'serviceErr.techNotFound',
  'Account not found.': 'serviceErr.accountNotFound',
  'Vehicle not found.': 'serviceErr.vehicleNotFound',
  'Service not found.': 'serviceErr.serviceNotFound',
  'Transaction not found.': 'serviceErr.txnNotFound',
  'The technician can’t be changed once the drive has started.': 'serviceErr.cannotChangeTech',
  'This job is no longer assigned to you.': 'serviceErr.noLongerAssigned',
  'Finish your current job before driving to the next one.': 'serviceErr.finishCurrentJob',
  'Only a newly assigned job can be rejected.': 'serviceErr.onlyNewlyAssigned',
  'That status isn’t available for this booking.': 'serviceErr.statusUnavailable',
  'This booking is already closed.': 'serviceErr.alreadyClosed',
  'An account with this email already exists. Log in instead.': 'serviceErr.emailExists',
  'Email or password is incorrect.': 'serviceErr.badCredentials',
  'That code doesn’t match. Check the code shown above.': 'serviceErr.badOtp',
  'You have already added a vehicle with this registration.': 'serviceErr.duplicateReg',
  'This booking has no payment due.': 'serviceErr.noPaymentDue',
  'No cash payment is waiting on this booking.': 'serviceErr.noCashPending',
  'Only a successful payment can be refunded.': 'serviceErr.onlySuccessRefund',
};

export function localizeServiceError(lang: Language, msg: string): string {
  if (lang === 'en') return msg;
  const exact = EXACT_SERVICE_ERRORS[msg];
  if (exact) return translate(lang, exact);
  const wrongRole = /^This is a (customer|technician|admin) account\. Use the \1 login\.$/.exec(msg);
  if (wrongRole) {
    const role = translate(lang, `role.${wrongRole[1] as Role}` as MessageKey);
    return translate(lang, 'serviceErr.wrongRole', { role });
  }
  return msg;
}

const EXACT_UI_ERRORS: Record<string, MessageKey> = {
  'Enter a full name.': 'validation.name',
  'Enter an email like name@example.com.': 'validation.email',
  'Enter a 10-digit Indian mobile number.': 'validation.phone',
  'Use at least 8 characters.': 'validation.password',
  'Enter a registration like KA 05 MN 4217.': 'validation.registration',
  'Enter a full phone number.': 'validation.phoneFull',
  'Enter your password.': 'auth.enterPassword',
  'Enter the 6-digit code.': 'app.otpInvalid',
  'Choose a service to continue.': 'booking.chooseService',
  'Choose an area.': 'app.chooseAreaError',
  'Enter a street or landmark.': 'app.enterStreetError',
  'Choose a date and time.': 'booking.chooseDateTime',
  'Choose a time at least 30 minutes from now.': 'booking.minTime30',
  'Choose a date within the next 30 days.': 'booking.maxTime30',
  'Add a few words so the technician brings the right tools.': 'booking.problemShort',
  'Choose at least one skill.': 'tech.skillsError',
  'Enter a whole amount in rupees.': 'admin.priceError',
};

const REQUIRED_WHAT: Record<string, MessageKey> = {
  'a message': 'validation.what.aMessage',
  'a name': 'validation.what.aName',
  'what the customer would say': 'validation.what.symptom',
  'a description': 'validation.what.description',
  'the make': 'validation.what.make',
  'the model': 'validation.what.model',
  'a street or building': 'validation.what.address',
  'the business name': 'validation.what.businessName',
  'the address': 'validation.what.theAddress',
};

export function localizeUiError(lang: Language, msg?: string): string | undefined {
  if (!msg || lang === 'en') return msg;
  const exact = EXACT_UI_ERRORS[msg];
  if (exact) return translate(lang, exact);
  const req = /^Enter (.+)\.$/.exec(msg);
  if (req) {
    const whatKey = REQUIRED_WHAT[req[1]!];
    const what = whatKey ? translate(lang, whatKey) : req[1]!;
    return translate(lang, 'validation.required', { what });
  }
  const rule = /^Enter a whole number up to (\d+)\.$/.exec(msg);
  if (rule) return translate(lang, 'admin.ruleError', { max: rule[1]! });
  return msg;
}

export function createDateFormatters(lang: Language) {
  const locale = LANGUAGE_META[lang]?.locale ?? LANGUAGE_META[DEFAULT_LANGUAGE].locale;
  const make = (options: Intl.DateTimeFormatOptions) => {
    const fmt = new Intl.DateTimeFormat(locale, options);
    return (iso: string | number | Date) => fmt.format(new Date(iso));
  };
  const formatDate = make({ day: 'numeric', month: 'short', year: 'numeric' });
  const formatDay = make({ day: 'numeric', month: 'short' });
  const formatTime = make({ hour: 'numeric', minute: '2-digit', hour12: true });
  const formatDateTime = (iso: string | number | Date) => `${formatDay(iso)}, ${formatTime(iso)}`;
  return { formatDate, formatDay, formatTime, formatDateTime };
}

export const statusLabel = (lang: Language, s: BookingStatus) => translate(lang, `status.${s}.label` as MessageKey);
export const statusCustomerLine = (lang: Language, s: BookingStatus) => translate(lang, `status.${s}.line` as MessageKey);
export const paymentStatusLabel = (lang: Language, s: PaymentStatus) => translate(lang, `paymentStatus.${s}` as MessageKey);
export const txnStatusLabel = (lang: Language, s: TransactionStatus) => translate(lang, `txnStatus.${s}` as MessageKey);
export const paymentMethodLabel = (lang: Language, m: PaymentMethod) => translate(lang, `paymentMethod.${m}` as MessageKey);
export const roleLabel = (lang: Language, r: Role) => translate(lang, `role.${r}` as MessageKey);
export const categoryLabel = (lang: Language, c: ServiceCategory) => translate(lang, `category.${c}` as MessageKey);
export const categoryShortLabel = (lang: Language, c: ServiceCategory) => translate(lang, `categoryShort.${c}` as MessageKey);
export const vehicleTypeLabel = (lang: Language, v: VehicleType) => translate(lang, `vehicleType.${v}` as MessageKey);
export const fuelTypeLabel = (lang: Language, f: FuelType) => translate(lang, `fuelType.${f}` as MessageKey);
