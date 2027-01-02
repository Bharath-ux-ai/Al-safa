import { Pencil } from 'lucide-react';
import { Skeleton, Plate } from '@/components/ui';
import { useI18n } from '@/context/LanguageContext';
import { useCatalog } from '@/hooks/data';
import { useQuery } from '@/hooks/useQuery';
import { services } from '@/services';
import { phoneText } from '@/utils/format';
import { normalisePhone, normaliseRegistration } from '@/utils/validation';
import type { Draft, Step } from '../draft';
import { PriceBreakdown } from '../PriceBreakdown';

export function ReviewStep({ draft, goTo }: { draft: Draft; goTo: (s: Step) => void }) {
  const { data: catalog } = useCatalog();
  const { data: quote } = useQuery(() => services.bookings.quote(draft), [draft.serviceId, draft.timing, draft.scheduledFor]);
  const { t, service, areaName, formatDateTime, bookingProblem } = useI18n();
  if (!catalog || !quote) return <Skeleton />;
  const foundService = catalog.find((s) => s.id === draft.serviceId);
  const rows: Array<[string, Step, React.ReactNode]> = [
    [t('booking.review.service'), 'service', foundService ? service(foundService).name : undefined],
    [t('booking.review.vehicle'), 'vehicle', <span key="v" className="inline-flex flex-wrap items-center gap-2">{draft.vehicle.make} {draft.vehicle.model}<Plate reg={normaliseRegistration(draft.vehicle.registration)} /></span>],
    [t('booking.review.contact'), 'contact', <>{draft.contact.name}, <span dir="ltr" className="inline-block">{phoneText(normalisePhone(draft.contact.phone))}</span></>],
    [t('booking.review.location'), 'location', [draft.address, draft.landmark, areaName(draft.areaId)].filter(Boolean).join(', ')],
    [t('booking.review.when'), 'timing', draft.timing === 'immediate' ? t('booking.asap') : formatDateTime(draft.scheduledFor)],
    [t('booking.review.problem'), 'problem', bookingProblem(draft.problem)],
  ];
  return (
    <div className="space-y-6">
      <dl className="divide-y divide-line rounded-xl border border-line">
        {rows.map(([label, step, value]) => (
          <div key={label} className="flex items-start gap-3 py-2.5 pe-2 ps-4">
            <div className="min-w-0 flex-1"><dt className="text-sm text-muted">{label}</dt><dd className="font-medium break-words">{value}</dd></div>
            <button type="button" onClick={() => goTo(step)} aria-label={t('booking.review.change', { field: label.toLowerCase() })} className="grid size-10 shrink-0 place-items-center rounded-lg text-blue hover:bg-blue-soft"><Pencil size={17} /></button>
          </div>
        ))}
      </dl>
      <PriceBreakdown price={quote} totalLabel={t('booking.review.estimatedTotal')} />
      <p className="text-sm text-muted">{t('booking.review.payLaterNote')}</p>
    </div>
  );
}
