import { useState } from 'react';
import { Pencil, Plus } from 'lucide-react';
import type { Service, ServiceCategory, Settings } from '@/types';
import { Button, Input, Modal, Panel, Select, Skeleton, Switch, Textarea } from '@/components/ui';
import { ServiceIcon } from '@/components/brand/ServiceIcon';
import { PriceBreakdown } from '@/components/booking/PriceBreakdown';
import { useI18n } from '@/context/LanguageContext';
import { useCatalog, useSettings } from '@/hooks/data';
import { useAction } from '@/hooks/useAction';
import type { MessageKey } from '@/i18n/locales/en';
import { services } from '@/services';
import { calculateQuote } from '@/services/booking/pricing';
import { check, collect, hasErrors, type Errors } from '@/utils/validation';
import { AdminPage } from './shared';

const CATEGORIES: ServiceCategory[] = ['towing', 'battery', 'tyre', 'fuel', 'breakdown', 'lockout', 'general'];
const blank = { name: '', category: 'general' as ServiceCategory, symptom: '', description: '', includes: '', basePrice: '' };
const priceError = (v: string) => (/^\d+$/.test(v) && Number(v) > 0 && Number(v) <= 100_000 ? undefined : 'Enter a whole amount in rupees.');

function ServiceDialog({ service: rawSvc, onClose }: { service: Service | null; onClose: () => void }) {
  const { t, categoryLabel } = useI18n();
  const [form, setForm] = useState(rawSvc ? { ...rawSvc, includes: rawSvc.includes.join('\n'), basePrice: String(rawSvc.basePrice) } : blank);
  const [errors, setErrors] = useState<Errors<typeof blank>>({});
  const { busy, run } = useAction();
  const set = (patch: Partial<typeof blank>) => setForm({ ...form, ...patch });
  const save = async () => {
    const found = collect<typeof blank>({ name: check.required(form.name, 'a name'), symptom: check.required(form.symptom, 'what the customer would say'), description: check.required(form.description, 'a description'), basePrice: priceError(form.basePrice) });
    setErrors(found);
    if (hasErrors(found)) return;
    const saved = await run(() => services.catalog.save({ name: form.name.trim(), category: form.category, symptom: form.symptom.trim(), description: form.description.trim(), includes: form.includes.split('\n').map((l) => l.trim()).filter(Boolean), basePrice: Number(form.basePrice), enabled: rawSvc?.enabled ?? true }, rawSvc?.id), t('admin.serviceSaved'));
    if (saved) onClose();
  };
  return (
    <Modal open wide onClose={onClose} title={rawSvc ? t('admin.editService') : t('admin.addService')} footer={<><Button variant="outline" onClick={onClose}>{t('ui.cancel')}</Button><Button loading={busy} onClick={save}>{t('admin.saveService')}</Button></>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label={t('admin.serviceName')} value={form.name} error={errors.name} onChange={(e) => set({ name: e.target.value })} />
        <Select label={t('admin.serviceCategory')} value={form.category} options={CATEGORIES.map((c) => ({ value: c, label: categoryLabel(c) }))} onChange={(e) => set({ category: e.target.value as ServiceCategory })} />
        <Input label={t('admin.serviceSymptom')} placeholder={t('admin.serviceSymptomPh')} value={form.symptom} error={errors.symptom} onChange={(e) => set({ symptom: e.target.value })} />
        <Input label={t('admin.serviceBasePrice')} inputMode="numeric" value={form.basePrice} error={errors.basePrice} onChange={(e) => set({ basePrice: e.target.value })} />
        <Textarea className="sm:col-span-2" rows={2} label={t('admin.serviceDescription')} value={form.description} error={errors.description} onChange={(e) => set({ description: e.target.value })} />
        <Textarea className="sm:col-span-2" rows={3} label={t('admin.serviceIncludes')} value={form.includes} onChange={(e) => set({ includes: e.target.value })} />
      </div>
    </Modal>
  );
}

export function ServicesAdminPage() {
  const { data } = useCatalog();
  const [editing, setEditing] = useState<Service | null | undefined>();
  const { busy, run } = useAction();
  const { t, service, money } = useI18n();
  if (!data) return <Skeleton rows={5} />;
  return (
    <AdminPage title={t('admin.nav.services')} text={t('admin.servicesDesc')} action={<Button onClick={() => setEditing(null)}><Plus size={18} aria-hidden />{t('admin.addService')}</Button>}>
      <Panel className="divide-y divide-line">
        {data.map((raw) => {
          const s = service(raw);
          return (
            <div key={s.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 px-5 py-4">
              <ServiceIcon category={s.category} size={26} className={s.enabled ? 'text-blue' : 'text-muted'} />
              <div className={`min-w-44 flex-1 ${s.enabled ? '' : 'opacity-60'}`}><h2 className="text-base">{s.name}</h2><p className="text-[15px] text-muted">{s.description}</p></div>
              <b className="tnum text-lg">{money(s.basePrice)}</b>
              <Button size="sm" variant="outline" aria-label={`${t('admin.editService')}: ${s.name}`} onClick={() => setEditing(raw)}><Pencil size={15} aria-hidden />{t('admin.editService')}</Button>
              <Switch label={t('admin.serviceAvailAria', { name: s.name })} checked={s.enabled} disabled={busy} onChange={(v) => run(() => services.catalog.setEnabled(s.id, v), t('admin.serviceStateToast', { name: s.name, state: v ? t('admin.serviceOn') : t('admin.serviceOff') }))} />
            </div>
          );
        })}
      </Panel>
      {editing !== undefined && <ServiceDialog service={editing} onClose={() => setEditing(undefined)} />}
    </AdminPage>
  );
}

const rules: ReadonlyArray<readonly ['priorityFee' | 'nightSurchargePct' | 'gstPct' | 'payoutPct', MessageKey, number]> = [
  ['priorityFee', 'admin.rule.priorityFee', 5000],
  ['nightSurchargePct', 'admin.rule.nightSurchargePct', 100],
  ['gstPct', 'admin.rule.gstPct', 50],
  ['payoutPct', 'admin.rule.payoutPct', 100],
];

function PricingEditor({ catalog, settings }: { catalog: Service[]; settings: Settings }) {
  const [prices, setPrices] = useState<Record<string, string>>(() => Object.fromEntries(catalog.map((s) => [s.id, String(s.basePrice)])));
  const [form, setForm] = useState(() => Object.fromEntries(rules.map(([k]) => [k, String(settings[k])])) as Record<(typeof rules)[number][0], string>);
  const [example, setExample] = useState(catalog[0]?.id ?? '');
  const [night, setNight] = useState(false);
  const { busy, run } = useAction();
  const { t, service } = useI18n();
  const ruleError = (v: string, max: number) => (/^\d+$/.test(v) && Number(v) <= max ? undefined : `Enter a whole number up to ${max}.`);
  const bad = catalog.some((s) => priceError(prices[s.id] ?? '')) || rules.some(([k, , max]) => ruleError(form[k], max));
  const changed = catalog.some((s) => prices[s.id] !== String(s.basePrice)) || rules.some(([k]) => form[k] !== String(settings[k]));
  const save = () => run(async () => {
    for (const s of catalog) if (prices[s.id] !== String(s.basePrice)) await services.catalog.setPrice(s.id, Number(prices[s.id]));
    await services.settings.update(Object.fromEntries(rules.map(([k]) => [k, Number(form[k])])));
  }, t('admin.pricesSaved'));
  const at = new Date(); at.setHours(night ? 23 : 12);
  const quote = calculateQuote({ basePrice: Number(prices[example]) || 0, timing: 'immediate', at, settings: { priorityFee: Number(form.priorityFee) || 0, nightSurchargePct: Number(form.nightSurchargePct) || 0, gstPct: Number(form.gstPct) || 0 } });
  return (
    <AdminPage title={t('admin.pricingTitle')} text={t('admin.pricingText')} action={<Button loading={busy} disabled={!changed || bad} onClick={save}>{t('admin.savePrices')}</Button>}>
      <div className="grid items-start gap-6 @4xl:grid-cols-[1.4fr_1fr]">
        <Panel title={t('admin.basePrices')}><div className="grid gap-4 p-5 @2xl:grid-cols-2">{catalog.map((raw) => { const s = service(raw); return <Input key={s.id} label={`${s.name} (₹)`} inputMode="numeric" value={prices[s.id] ?? ''} error={priceError(prices[s.id] ?? '')} onChange={(e) => setPrices({ ...prices, [s.id]: e.target.value })} />; })}</div></Panel>
        <div className="space-y-6">
          <Panel title={t('admin.chargesAndShares')}><div className="space-y-4 p-5">{rules.map(([k, labelKey, max]) => <Input key={k} label={t(labelKey)} inputMode="numeric" value={form[k]} error={ruleError(form[k], max)} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />)}</div></Panel>
          <Panel title={t('admin.tryPrice')}><div className="space-y-4 p-5"><Select label={t('admin.col.service')} value={example} onChange={(e) => setExample(e.target.value)} options={catalog.map((raw) => { const s = service(raw); return { value: s.id, label: s.name }; })} /><label className="flex min-h-10 cursor-pointer items-center gap-3"><input type="checkbox" className="size-4.5 accent-blue" checked={night} onChange={(e) => setNight(e.target.checked)} />{t('admin.bookedAtNight')}</label><PriceBreakdown price={quote} /></div></Panel>
        </div>
      </div>
    </AdminPage>
  );
}
export function PricingPage() {
  const { data: catalog } = useCatalog();
  const { data: settings } = useSettings();
  if (!catalog || !settings) return <Skeleton rows={5} />;
  return <PricingEditor catalog={catalog} settings={settings} />;
}
