import { useState } from 'react';
import { LogOut } from 'lucide-react';
import { useNavigate } from 'react-router';
import type { ServiceCategory, Technician } from '@/types';
import { Avatar, Button, Facts, Input, LanguageSelect, Panel, Plate, Select, Skeleton } from '@/components/ui';
import { ColumnChart } from '@/components/charts';
import { useAuth, useCurrentUser } from '@/context/AuthContext';
import { useI18n } from '@/context/LanguageContext';
import { AREAS } from '@/data/areas';
import { useBookings, useTechnician } from '@/hooks/data';
import { useAction } from '@/hooks/useAction';
import { Screen } from '@/layouts/PhoneShell';
import { services } from '@/services';
import { completedAt, startOfDay, technicianStats } from '@/services/technician';
import { phoneText } from '@/utils/format';
import { check, normalisePhone } from '@/utils/validation';

const CATEGORIES: ServiceCategory[] = ['towing', 'battery', 'tyre', 'fuel', 'breakdown', 'lockout', 'general'];

export function TechEarnings() {
  const { data: jobs } = useBookings({ technicianId: useCurrentUser('technician').id });
  const { t, money, formatDay, formatDateTime, serviceName } = useI18n();
  if (!jobs) return <Screen title={t('tech.tab.earnings')}><Skeleton /></Screen>;
  const stats = technicianStats(jobs);
  const done = jobs.filter((b) => b.status === 'completed');
  const days = Array.from({ length: 14 }, (_, i) => {
    const from = startOfDay(13 - i); const to = startOfDay(12 - i);
    return { label: formatDay(from), value: done.filter((b) => { const ms = Date.parse(completedAt(b)); return ms >= from && ms < to; }).reduce((s, b) => s + (b.payout ?? 0), 0) };
  });
  return (
    <Screen title={t('tech.tab.earnings')}>
      <div className="tnum"><p className="text-4xl font-extrabold tracking-[-0.03em]">{money(stats.month)}</p><p className="text-muted">{t('tech.earningsSummary', { amount: money(stats.week) })}</p></div>
      <Panel title={t('tech.last14Days')}><div className="p-4"><ColumnChart data={days} format={money} label={t('tech.earningsPerDay')} /></div></Panel>
      <Panel title={t('tech.completedJobs')}><ul className="divide-y divide-line px-4">{done.slice(0, 12).map((b) => <li key={b.id} className="flex items-center justify-between gap-3 py-3"><span><b className="block leading-tight">{serviceName(b.serviceId, b.serviceName)}</b><span className="text-sm text-muted">{formatDateTime(completedAt(b))}</span></span><b className="tnum">{money(b.payout ?? 0)}</b></li>)}{!done.length && <li className="py-4 text-muted">{t('tech.noCompletedJobs')}</li>}</ul></Panel>
    </Screen>
  );
}

function ProfileEditor({ tech }: { tech: Technician }) {
  const [form, setForm] = useState({ phone: phoneText(tech.phone), areaId: tech.areaId, skills: tech.skills });
  const [error, setError] = useState<{ phone?: string; skills?: string }>({});
  const { busy, run } = useAction();
  const { t, areaName, categoryLabel, uiError } = useI18n();
  const toggle = (s: ServiceCategory) => setForm({ ...form, skills: form.skills.includes(s) ? form.skills.filter((x) => x !== s) : [...form.skills, s] });
  const save = () => {
    const found = { phone: check.phone(form.phone), skills: form.skills.length ? undefined : 'Choose at least one skill.' };
    setError(found);
    if (!found.phone && !found.skills) void run(() => services.technicians.updateProfile(tech.id, { ...form, phone: normalisePhone(form.phone) }), t('account.profileSaved'));
  };
  return (
    <div className="space-y-4 p-4">
      <Input label={t('auth.mobile')} type="tel" value={form.phone} error={error.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
      <Select label={t('tech.baseArea')} value={form.areaId} options={AREAS.map((a) => ({ value: a.id, label: areaName(a.id) }))} onChange={(e) => setForm({ ...form, areaId: e.target.value })} />
      <fieldset><legend className="mb-2 text-sm font-semibold">{t('tech.skills')}</legend><div className="flex flex-wrap gap-2">{CATEGORIES.map((c) => <button key={c} type="button" aria-pressed={form.skills.includes(c)} onClick={() => toggle(c)} className={`min-h-10 rounded-lg border px-3 text-[15px] font-medium ${form.skills.includes(c) ? 'border-blue bg-blue-soft text-blue-dark' : 'border-line bg-white'}`}>{categoryLabel(c)}</button>)}</div>{error.skills && <p className="mt-2 text-sm font-medium text-red">{uiError(error.skills)}</p>}</fieldset>
      <Button className="w-full" loading={busy} onClick={save}>{t('account.saveProfile')}</Button>
    </div>
  );
}

export function TechProfile() {
  const user = useCurrentUser('technician');
  const { data: tech } = useTechnician(user.id);
  const { logout } = useAuth();
  const navigate = useNavigate();
  const { t, formatDate } = useI18n();
  if (!tech) return <Screen title={t('tech.tab.profile')}><Skeleton /></Screen>;
  return (
    <Screen title={t('tech.tab.profile')}>
      <div className="flex items-center gap-4"><Avatar name={tech.name} size="lg" /><div><b className="block text-xl">{tech.name}</b><span dir="ltr" className="inline-block text-muted">{tech.email}</span></div></div>
      <Panel className="px-4"><Facts rows={[[t('tech.van'), <Plate key="p" reg={tech.vanRegistration} commercial />], [t('tech.joined'), formatDate(tech.joinedAt)]]} /></Panel>
      <Panel title={t('lang.label')}><div className="p-4"><LanguageSelect className="w-full" /></div></Panel>
      <Panel title={t('tech.workDetails')}><ProfileEditor tech={tech} /></Panel>
      <Button variant="outline" className="w-full" onClick={async () => { await logout('technician'); navigate('/tech/login'); }}><LogOut size={18} aria-hidden />{t('auth.logOut')}</Button>
    </Screen>
  );
}
