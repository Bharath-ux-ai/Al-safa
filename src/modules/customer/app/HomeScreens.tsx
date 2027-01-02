import { useState } from 'react';
import { ChevronRight, CircleHelp, Siren } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import { Button, ChoiceCard, Input, Panel, Select, Skeleton } from '@/components/ui';
import { Logo } from '@/components/brand/Logo';
import { RoadProgress } from '@/components/brand/RoadProgress';
import { ServiceIcon } from '@/components/brand/ServiceIcon';
import { newDraft, type Draft, type Step } from '@/components/booking/draft';
import { VehicleArt } from '@/components/brand/VehicleArt';
import { useCurrentUser } from '@/context/AuthContext';
import { useI18n } from '@/context/LanguageContext';
import { AREAS } from '@/data/areas';
import { useBookings, useCatalog, useVehicles } from '@/hooks/data';
import { useSessionState } from '@/hooks/useSessionState';
import { Screen } from '@/layouts/PhoneShell';
import { canPay, isActive } from '@/services/booking/stateMachine';
import { firstName, plateText } from '@/utils/format';

export function HomeScreen() {
  const user = useCurrentUser('customer');
  const { data: catalog } = useCatalog();
  const { data: bookings } = useBookings({ customerId: user.id });
  const { data: vehicles } = useVehicles(user.id);
  const { t, statusCustomerLine, serviceName, categoryShortLabel, money } = useI18n();
  if (!catalog || !bookings || !vehicles) return <Screen><Skeleton rows={4} /></Screen>;
  const active = bookings.find(isActive);
  const due = bookings.find(canPay);
  return (
    <Screen bare>
      <div className="on-dark rounded-b-3xl bg-navy px-5 pt-5 pb-6 text-white">
        <div className="flex items-center justify-between"><Logo dark /><Link to="/app/help" aria-label={t('app.helpAria')} className="grid size-11 place-items-center rounded-lg hover:bg-white/10"><CircleHelp size={22} /></Link></div>
        <h1 className="mt-4 text-[27px] leading-tight font-extrabold tracking-[-0.03em]">{t('app.hiStuck', { name: firstName(user.name) })}</h1>
        <Link to="/app/emergency" className="mt-4 flex items-center gap-4 rounded-2xl bg-yellow p-4 text-navy transition-colors hover:bg-yellow-dark">
          <Siren size={34} strokeWidth={1.9} aria-hidden /><span className="flex-1"><b className="block text-lg leading-tight">{t('app.emergencyAssist')}</b><span className="text-[15px]">{t('app.emergencyAssistSub')}</span></span><ChevronRight className="rtl:rotate-180" aria-hidden />
        </Link>
      </div>
      <div className="space-y-6 p-4 pb-8">
        {active && <Link to={`/app/track/${active.id}`} className="block rounded-xl border border-line bg-white p-4"><span className="mb-3 flex items-center justify-between gap-3"><b>{statusCustomerLine(active.status)}</b><ChevronRight size={20} className="shrink-0 text-muted rtl:rotate-180" aria-hidden /></span><RoadProgress status={active.status} compact /></Link>}
        {due && <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-white p-4"><p><b className="tnum block text-lg">{t('app.dueShort', { amount: money(due.price.total) })}</b><span className="text-sm text-muted">{serviceName(due.serviceId, due.serviceName)}</span></p><Button to={`/app/pay/${due.id}`} variant="accent">{t('account.payNow')}</Button></div>}
        <section>
          <div className="mb-3 flex items-center justify-between"><h2 className="text-lg">{t('account.bookService')}</h2><Link to="/app/services" className="text-sm font-semibold text-blue">{t('app.seePrices')}</Link></div>
          <div className="grid grid-cols-4 gap-2">
            {catalog.filter((s) => s.enabled).slice(0, 8).map((s) => <Link key={s.id} to={`/app/book?service=${s.id}`} className="flex min-w-0 flex-col items-center gap-2 rounded-xl px-1 py-2.5 text-center text-[12px] leading-snug font-medium break-words hover:bg-white"><span className="grid size-13 place-items-center rounded-2xl bg-white text-blue ring-1 ring-line"><ServiceIcon category={s.category} size={25} /></span><span className="w-full break-words">{categoryShortLabel(s.category)}</span></Link>)}
          </div>
        </section>
        <section>
          <div className="mb-3 flex items-center justify-between"><h2 className="text-lg">{t('account.vehicles')}</h2><Link to="/app/vehicles" className="text-sm font-semibold text-blue">{t('account.manage')}</Link></div>
          <Panel className="divide-y divide-line px-4">{vehicles.map((v) => <div key={v.id} className="flex items-center gap-4 py-3"><VehicleArt type={v.type} className="h-9" /><div><b className="block leading-tight">{v.make} {v.model}</b><span dir="ltr" className="tnum inline-block text-sm text-muted">{plateText(v.registration)}</span></div></div>)}{!vehicles.length && <p className="py-4 text-muted">{t('app.addVehicleHint')}</p>}</Panel>
        </section>
      </div>
    </Screen>
  );
}

export function ServicesScreen() {
  const { data } = useCatalog();
  const { t, service, money } = useI18n();
  return (
    <Screen title={t('nav.services')} back="/app/home">
      {!data ? <Skeleton rows={6} /> : <Panel className="divide-y divide-line overflow-hidden">{data.filter((s) => s.enabled).map((raw) => {
        const s = service(raw);
        return <Link key={s.id} to={`/app/book?service=${s.id}`} className="flex gap-4 p-4 hover:bg-ground"><ServiceIcon category={s.category} size={26} className="mt-0.5 shrink-0 text-blue" /><span className="flex-1"><b className="block">{s.name}</b><span className="mt-0.5 block text-sm text-muted">{s.description}</span></span><b className="tnum">{money(s.basePrice)}</b></Link>;
      })}</Panel>}
    </Screen>
  );
}

/** Three questions, then straight to the review step. */
export function EmergencyScreen() {
  const user = useCurrentUser('customer');
  const navigate = useNavigate();
  const { data: catalog } = useCatalog();
  const { data: vehicles } = useVehicles(user.id);
  const { t, service: localizeSvc, areaName } = useI18n();
  const [, setSaved] = useSessionState<{ draft: Draft; step: Step }>(`alsafa.draft.${user.id}`, () => ({ draft: newDraft(user), step: 'service' }));
  const [serviceId, setServiceId] = useState('svc-general');
  const [vehicleId, setVehicleId] = useState('');
  const [areaId, setAreaId] = useState('');
  const [address, setAddress] = useState('');
  const [tried, setTried] = useState(false);
  if (!catalog || !vehicles) return <Screen title={t('app.emergencyTitle')} back="/app/home"><Skeleton /></Screen>;
  const vehicle = vehicles.find((v) => v.id === vehicleId) ?? vehicles[0];
  const rawService = catalog.find((s) => s.id === serviceId && s.enabled);

  const go = () => {
    setTried(true);
    if (!rawService || !areaId || !address.trim()) return;
    const locService = localizeSvc(rawService);
    const draft: Draft = { ...newDraft(user), serviceId, areaId, address, problem: t('app.emergencyPrefix', { symptom: locService.symptom }), ...(vehicle ? { vehicleId: vehicle.id, vehicle: { type: vehicle.type, make: vehicle.make, model: vehicle.model, fuel: vehicle.fuel, registration: plateText(vehicle.registration) } } : {}) };
    setSaved({ draft, step: vehicle ? 'review' : 'vehicle' });
    navigate('/app/book');
  };
  return (
    <Screen title={t('app.emergencyAssist')} back="/app/home" footer={<Button variant="accent" size="lg" className="w-full" onClick={go}>{t('app.checkPriceConfirm')}</Button>}>
      <p className="rounded-lg bg-red-soft px-4 py-3 text-[15px]"><b>{t('app.staySafeBold')}</b> {t('app.staySafeRest')}</p>
      <section><h2 className="mb-2.5 text-lg">{t('app.whatHappened')}</h2>
        <div role="radiogroup" aria-label={t('app.whatHappened')} className="grid grid-cols-2 gap-2">{catalog.filter((s) => s.enabled).map((raw) => {
          const s = localizeSvc(raw);
          return <ChoiceCard key={s.id} selected={serviceId === s.id} onSelect={() => setServiceId(s.id)} className="p-3!"><ServiceIcon category={s.category} className="mb-1.5 text-blue" /><span className="text-[15px] leading-tight font-semibold">{s.symptom}</span></ChoiceCard>;
        })}</div>
      </section>
      <Select label={t('booking.areaShortLabel')} placeholder={t('booking.chooseArea')} value={areaId} error={tried && !areaId ? 'Choose an area.' : undefined} onChange={(e) => setAreaId(e.target.value)} options={AREAS.map((a) => ({ value: a.id, label: areaName(a.id) }))} />
      <Input label={t('app.streetLandmark')} value={address} error={tried && !address.trim() ? 'Enter a street or landmark.' : undefined} placeholder={t('app.streetPlaceholder')} onChange={(e) => setAddress(e.target.value)} />
      {vehicles.length > 0 && <Select label={t('booking.fact.vehicle')} value={vehicle?.id} onChange={(e) => setVehicleId(e.target.value)} options={vehicles.map((v) => ({ value: v.id, label: `${v.make} ${v.model}, ${plateText(v.registration)}` }))} />}
    </Screen>
  );
}
