export type Errors<T> = Partial<Record<keyof T, string>>;

export const normaliseRegistration = (v: string) => v.toUpperCase().replace(/[^A-Z0-9]/g, '');
export const normalisePhone = (v: string) => v.replace(/\D/g, '').replace(/^(?:91|0)(?=\d{10}$)/, '');

export const check = {
  name: (v: string) => (v.trim().length < 2 ? 'Enter a full name.' : undefined),
  email: (v: string) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? undefined : 'Enter an email like name@example.com.'),
  phone: (v: string) => (/^[6-9]\d{9}$/.test(normalisePhone(v)) ? undefined : 'Enter a 10-digit Indian mobile number.'),
  password: (v: string) => (v.length < 8 ? 'Use at least 8 characters.' : undefined),
  registration: (v: string) => (/^[A-Z]{2}\d{1,2}[A-Z]{0,3}\d{4}$/.test(normaliseRegistration(v)) ? undefined : 'Enter a registration like KA 05 MN 4217.'),
  required: (v: string, what: string) => (v.trim() ? undefined : `Enter ${what}.`),
};

/** Drops empty results so `hasErrors` can be a simple key count. */
export function collect<T>(errors: Errors<T>): Errors<T> {
  return Object.fromEntries(Object.entries(errors).filter(([, v]) => v)) as Errors<T>;
}
export const hasErrors = (e: object) => Object.keys(e).length > 0;
