import { memo, useMemo } from 'react';
import { useI18n } from '@/context/LanguageContext';
import { buildStreetMap, MAP_H, MAP_W, splitRoute, toPath, type StreetMap } from './streetGrid';

const fills = { land: '#ece8df', park: '#dce7de', lake: '#d4e2ef' };

const Streets = memo(function Streets({ map }: { map: StreetMap }) {
  return (
    <>
      <rect width={MAP_W} height={MAP_H} fill="#f8f6f1" />
      {map.blocks.map((b, i) => <polygon key={i} points={b.points} fill={fills[b.kind]} />)}
      {map.arterials.map((p) => <g key={p}><polyline points={p} fill="none" stroke="#efe2bd" strokeWidth="13" /><polyline points={p} fill="none" stroke="#fff" strokeWidth="1.5" strokeDasharray="7 6" /></g>)}
    </>
  );
});

const Label = ({ x, y, text }: { x: number; y: number; text: string }) => {
  const w = Math.max(54, text.length * 7.5 + 20);
  return <g transform={`translate(${Math.min(Math.max(x - w / 2, 40), MAP_W - w - 40)} ${y})`}><rect width={w} height="22" rx="5" fill="#090e17" /><text x={w / 2} y="15" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#fff">{text}</text></g>;
};

/** Schematic map. `viewer` decides whose marker reads "You". */
export function TrackingMap({ mapKey, progress, technician, viewer = 'customer', className = '' }: {
  mapKey: string; progress: number; technician?: string; viewer?: 'customer' | 'technician' | 'admin'; className?: string;
}) {
  const { t } = useI18n();
  const map = useMemo(() => buildStreetMap(mapKey), [mapKey]);
  const { at, done, ahead } = splitRoute(map.route, progress);
  const end = map.route.at(-1)!;
  const together = progress >= 1;
  const ariaLabel = technician
    ? t('tracking.mapAriaTech', { tech: technician, pct: Math.round(progress * 100) })
    : t('tracking.mapAriaVehicle');
  return (
    <figure className={`relative overflow-hidden bg-[#e3e9f3] ${className}`}>
      <svg style={{ direction: 'ltr' }} viewBox={`0 0 ${MAP_W} ${MAP_H}`} preserveAspectRatio="xMidYMid slice" className="size-full" role="img" aria-label={ariaLabel}>
        <Streets map={map} />
        {technician && <>
          <path d={toPath(done)} fill="none" stroke="#93a3bd" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <path d={toPath(ahead)} fill="none" stroke="#fff" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
          <path d={toPath(ahead)} fill="none" stroke="#1e40af" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        </>}
        <circle cx={end[0]} cy={end[1]} r="10" fill="#1e40af" className="animate-ring" />
        <circle cx={end[0]} cy={end[1]} r="9" fill="#1e40af" stroke="#fff" strokeWidth="3" />
        <Label x={end[0]} y={end[1] - 38} text={viewer === 'customer' ? t('tracking.you') : t('tracking.customer')} />
        {technician && (
          <g>
            <g transform={`translate(${at[0]} ${at[1] + (together ? 22 : 0)})`}>
              <rect x="-17" y="-13" width="34" height="26" rx="7" fill="#d9ac4b" stroke="#090e17" strokeWidth="2" />
              <path d="M-11 4v-8h12v8M1-1h5l4 4v1H1" fill="none" stroke="#090e17" strokeWidth="1.8" strokeLinejoin="round" /><circle cx="-7" cy="5" r="2.4" fill="#090e17" /><circle cx="6" cy="5" r="2.4" fill="#090e17" />
            </g>
            <Label x={at[0]} y={at[1] + (together ? 40 : 18)} text={viewer === 'technician' ? t('tracking.you') : technician} />
          </g>
        )}
      </svg>
      <figcaption className="absolute top-3 start-3 rounded-md bg-yellow px-2.5 py-1 text-[13px] font-semibold text-navy">{t('tracking.mapBadge')}</figcaption>
    </figure>
  );
}
