const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
export const money = (n: number) => inr.format(n);

const fmt = (o: Intl.DateTimeFormatOptions) => {
  const f = new Intl.DateTimeFormat('en-IN', o);
  return (iso: string | number | Date) => f.format(new Date(iso));
};
export const formatDate = fmt({ day: 'numeric', month: 'short', year: 'numeric' });
export const formatDay = fmt({ day: 'numeric', month: 'short' });
export const formatTime = fmt({ hour: 'numeric', minute: '2-digit', hour12: true });
export const formatDateTime = (iso: string) => `${formatDay(iso)}, ${formatTime(iso)}`;

export const initials = (name: string) =>
  name.split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() ?? '').join('');
export const phoneText = (p: string) => (/^\d{10}$/.test(p) ? `+91 ${p.slice(0, 5)} ${p.slice(5)}` : p);
export const firstName = (name: string) => name.split(' ')[0] ?? name;

/** KA05MN4217 → KA 05 MN 4217 */
export const plateText = (reg: string) => reg.replace(/^([A-Z]{2})(\d{1,2})([A-Z]{0,3})(\d{4})$/, '$1 $2 $3 $4');

/** Value for <input type="datetime-local"> in local time. */
export function toLocalInput(date: Date) {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}T${p(date.getHours())}:${p(date.getMinutes())}`;
}
