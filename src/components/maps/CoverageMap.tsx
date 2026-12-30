import type { GeoPoint } from '@/types';
import { useI18n } from '@/context/LanguageContext';
import { AREAS } from '@/data/areas';

const W = 640; const H = 640;
const place = ({ lat, lng }: GeoPoint): [number, number] => [((lng - 77.44) / 0.36) * W, ((13.135 - lat) / 0.33) * H];
const line = (pts: Array<[number, number]>) => pts.map(([lat, lng]) => place({ lat, lng }).map((n) => n.toFixed(1)).join(',')).join(' ');

const ringRoad: Array<[number, number]> = [[13.0358, 77.597], [13.041, 77.624], [13.024, 77.648], [13.0045, 77.678], [12.9591, 77.6974], [12.9254, 77.6764], [12.9172, 77.6228], [12.9063, 77.5857], [12.9255, 77.5468], [12.9419, 77.525], [12.985, 77.512], [13.028, 77.522]];
const radials: Array<Array<[number, number]>> = [
  [[12.9756, 77.6066], [12.9172, 77.6228], [12.8452, 77.6602], [12.81, 77.69]],
  [[12.9756, 77.6066], [12.985, 77.65], [13.0045, 77.678], [13.03, 77.76], [13.05, 77.81]],
  [[12.9756, 77.6066], [12.96, 77.65], [12.9591, 77.6974], [12.9698, 77.75], [12.98, 77.81]],
  [[12.9756, 77.6066], [13.0031, 77.587], [13.0358, 77.597], [13.1007, 77.5963], [13.15, 77.61]],
  [[12.9756, 77.6066], [13.0031, 77.5643], [13.028, 77.5409], [13.045, 77.5], [13.06, 77.43]],
  [[12.9756, 77.6066], [12.9419, 77.525], [12.9081, 77.4826], [12.89, 77.43]],
  [[12.93, 77.5838], [12.9003, 77.5857], [12.86, 77.588], [12.79, 77.58]],
  [[12.93, 77.5838], [12.9255, 77.5468], [12.87, 77.54], [12.79, 77.52]],
];
const labelTop = new Set(['jayanagar', 'whitefield', 'indiranagar']);
const labelLeft = new Set(['jp-nagar', 'banashankari', 'mg-road', 'kengeri', 'malleshwaram', 'yeshwanthpur']);

/** Bangalore drawn from approximate coordinates. Selecting a pin selects an area. */
export function CoverageMap({ selected, onSelect, className = '' }: { selected?: string; onSelect?: (id: string) => void; className?: string }) {
  const { t, areaName } = useI18n();
  return (
    <svg style={{ direction: 'ltr' }} viewBox={`0 0 ${W} ${H}`} className={className} role="group" aria-label={t('coverage.mapLabel')}>
      <rect width={W} height={H} fill="#1a2942" />
      <polygon points={line(ringRoad)} fill="#213558" />
      {[[12.935, 77.662, 20, 11], [12.982, 77.62, 8, 9], [13.046, 77.583, 9, 6]].map(([lat, lng, rx, ry]) => { const [x, y] = place({ lat: lat!, lng: lng! }); return <ellipse key={lat} cx={x} cy={y} rx={rx} ry={ry} fill="#35619f" />; })}
      {[[12.976, 77.594, 13], [12.95, 77.585, 11]].map(([lat, lng, r]) => { const [x, y] = place({ lat: lat!, lng: lng! }); return <circle key={lat} cx={x} cy={y} r={r} fill="#24584f" />; })}
      {radials.map((r) => <polyline key={line(r)} points={line(r)} fill="none" stroke="#3c5684" strokeWidth="4" strokeLinejoin="round" />)}
      <polygon points={line(ringRoad)} fill="none" stroke="#f5b82e" strokeWidth="4" strokeLinejoin="round" opacity="0.85" />
      <text x="470" y="170" fill="#f5b82e" fontSize="14" fontWeight="600">{t('coverage.ringRoad')}</text>
      {AREAS.map((a) => {
        const [x, y] = place(a);
        const on = selected === a.id;
        const left = labelLeft.has(a.id);
        const top = labelTop.has(a.id);
        const name = areaName(a.id);
        return (
          <g key={a.id} role="button" tabIndex={0} aria-pressed={on} aria-label={name} className="cursor-pointer outline-offset-4"
            onClick={() => onSelect?.(a.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect?.(a.id); } }}>
            <rect x={left ? x - 110 : x - 14} y={y - 14} width="124" height="28" fill="transparent" />
            <circle cx={x} cy={y} r={on ? 11 : 6.5} fill={on ? '#f5b82e' : '#fff'} stroke="#101b2d" strokeWidth="3" />
            <text x={top ? x : left ? x - 13 : x + 13} y={top ? y - 14 : y + 5} textAnchor={top ? 'middle' : left ? 'end' : 'start'} fontSize="15" fontWeight={on ? 700 : 500} fill={on ? '#f5b82e' : '#fff'} stroke="#1a2942" strokeWidth="4" paintOrder="stroke">{name}</text>
          </g>
        );
      })}
    </svg>
  );
}
