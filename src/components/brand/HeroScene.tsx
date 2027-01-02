import { useI18n } from '@/context/LanguageContext';

/** Original illustration: a flatbed at work on a Bangalore flyover at night. */

const towers: Array<[x: number, w: number, h: number]> = [
  [0, 70, 120], [78, 46, 178], [130, 84, 96], [222, 54, 210], [284, 76, 142], [370, 40, 188], [980, 62, 150],
  [1050, 44, 226], [1100, 88, 118], [1196, 58, 196], [1262, 74, 134], [1344, 50, 214], [1398, 60, 108],
];

function Tower({ x, w, h, i }: { x: number; w: number; h: number; i: number }) {
  const windows = [];
  for (let r = 0; r < Math.floor(h / 22) - 1; r++) {
    for (let c = 0; c < Math.floor(w / 14) - 1; c++) {
      if ((r * 7 + c * 5 + i * 3) % 4 === 0) {
        windows.push(<rect key={`${r}-${c}`} x={x + 9 + c * 14} y={300 - h + 12 + r * 22} width="6" height="9" fill={(r + c) % 3 ? '#4a6594' : '#f5b82e'} opacity={(r + c) % 3 ? 0.7 : 0.75} />);
      }
    }
  }
  return <g><rect x={x} y={300 - h} width={w} height={h} fill={i % 2 ? '#1a2942' : '#1e3050'} />{windows}</g>;
}

function VidhanaSoudha() {
  return (
    <g transform="translate(520 0)" fill="#22365a">
      <rect x="0" y="222" width="400" height="78" /><rect x="110" y="196" width="180" height="104" />
      <path d="M164 196v-20h72v20zM168 176a32 32 0 0 1 64 0zM198 144h4v-18h-4z" />
      {[24, 344].map((x) => <path key={x} d={`M${x} 222v-10h32v10zM${x + 2} 212a14 14 0 0 1 28 0z`} />)}
      {Array.from({ length: 19 }, (_, i) => <rect key={i} x={12 + i * 20.5} y="240" width="8" height="46" fill="#f5b82e" opacity={i > 4 && i < 14 ? 0.55 : 0.25} />)}
    </g>
  );
}

const Wheel = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <g><circle cx={x} cy={y} r={r} fill="#070d17" /><circle cx={x} cy={y} r={r * 0.55} fill="#8c9bb5" /><circle cx={x} cy={y} r={r * 0.2} fill="#101b2d" /></g>
);

export function TowTruck() {
  return (
    <g>
      <polygon points="462,102 760,74 760,170 462,118" fill="url(#beam)" />
      <ellipse cx="235" cy="172" rx="250" ry="7" fill="#050a12" opacity="0.6" />
      {/* Car on the bed */}
      <path d="M40 90c0-15 6-21 18-24l30-7 27-25c6-6 13-8 21-8h50c12 0 20 3 28 11l23 23 24 7c11 3 15 9 15 19v6c0 5-3 8-8 8H48c-5 0-8-4-8-10z" fill="#e8eef9" />
      <path d="M104 58l20-18c4-4 9-6 14-6h20v24zM166 34h20c9 0 15 2 21 8l16 16h-57z" fill="#2c4470" />
      <path d="M40 80h236" stroke="#b9c6dd" strokeWidth="2" /><rect x="264" y="70" width="12" height="8" rx="3" fill="#f5b82e" /><rect x="40" y="72" width="8" height="9" rx="2" fill="#c4312b" />
      <Wheel x={88} y={88} r={17} /><Wheel x={222} y={88} r={17} />
      <path d="M70 104l18-16 18 16M204 104l18-16 18 16" stroke="#f5b82e" strokeWidth="3" fill="none" />
      {/* Bed and chassis */}
      <rect x="10" y="120" width="440" height="13" fill="#0a1220" />
      <rect x="0" y="104" width="304" height="18" rx="2" fill="#f5b82e" />
      <text x="14" y="118" fontSize="13" fontWeight="800" fill="#101b2d">AL SAFA 24x7</text>
      {Array.from({ length: 8 }, (_, i) => <polygon key={i} points={`${140 + i * 20},104 ${150 + i * 20},104 ${142 + i * 20},122 ${132 + i * 20},122`} fill="#101b2d" />)}
      <rect x="298" y="58" width="8" height="64" fill="#c98f12" />
      {/* Cab */}
      <path d="M312 128V44c0-9 5-14 14-14h56c10 0 16 4 21 12l22 36 28 8c7 2 10 7 10 14v28z" fill="#f5b82e" />
      <path d="M348 42h33c5 0 9 2 12 7l17 29h-62z" fill="#bcd3ff" /><path d="M356 78l22-36h12l-22 36z" fill="#fff" opacity="0.5" />
      <path d="M342 40v84M342 124h68V84" stroke="#c98f12" strokeWidth="2" fill="none" /><rect x="350" y="90" width="14" height="4" rx="2" fill="#101b2d" />
      <rect x="450" y="98" width="14" height="13" rx="3" fill="#fff8e2" /><rect x="444" y="122" width="24" height="9" rx="3" fill="#0a1220" />
      <Wheel x={74} y={146} r={24} /><Wheel x={130} y={146} r={24} /><Wheel x={400} y={146} r={24} />
      {/* Beacon */}
      <rect x="326" y="19" width="42" height="11" rx="4" fill="#ff9f1a" />
      <circle cx="347" cy="24" r="46" fill="url(#beacon)" className="animate-beacon" />
    </g>
  );
}

export function HeroScene({ className }: { className?: string }) {
  const { t } = useI18n();
  return (
    <svg viewBox="0 0 1440 440" preserveAspectRatio="xMidYMax slice" className={className} role="img" aria-label={t('home.heroIllustration')}>
      <defs>
        <linearGradient id="beam"><stop stopColor="#ffe9ad" stopOpacity="0.6" /><stop offset="1" stopColor="#ffe9ad" stopOpacity="0" /></linearGradient>
        <radialGradient id="beacon"><stop stopColor="#ffb63d" stopOpacity="0.85" /><stop offset="1" stopColor="#ffb63d" stopOpacity="0" /></radialGradient>
        <linearGradient id="lamp" x2="0" y2="1"><stop stopColor="#ffdf94" stopOpacity="0.32" /><stop offset="1" stopColor="#ffdf94" stopOpacity="0" /></linearGradient>
      </defs>
      {towers.map(([x, w, h], i) => <Tower key={x} x={x} w={w} h={h} i={i} />)}
      <VidhanaSoudha />
      {/* Treeline and parapet */}
      {[20, 180, 330, 470, 930, 1080, 1230, 1390].map((x, i) => <path key={x} d={`M${x} 302v-22m-34 0a34 ${24 + (i % 3) * 5} 0 0 1 68 0z`} fill="#13233a" stroke="#13233a" strokeWidth="6" />)}
      <rect y="296" width="1440" height="18" fill="#2a4066" />
      {Array.from({ length: 37 }, (_, i) => <rect key={i} x={i * 40} y="298" width="18" height="6" fill={i % 2 ? '#f5b82e' : '#fff'} opacity="0.65" />)}
      {[210, 610, 1010, 1410].map((x) => (
        <g key={x}><polygon points={`${x - 44},128 ${x - 24},128 ${x + 60},336 ${x - 150},336`} fill="url(#lamp)" /><path d={`M${x} 314V130q0-10-12-10h-26`} stroke="#4a6594" strokeWidth="5" fill="none" /><rect x={x - 48} y="117" width="26" height="8" rx="3" fill="#ffe9ad" /></g>
      ))}
      {/* Road */}
      <rect y="314" width="1440" height="126" fill="#0a1220" /><rect y="318" width="1440" height="3" fill="#fff" opacity="0.5" />
      <line x1="0" x2="1440" y1="418" y2="418" stroke="#f5b82e" strokeWidth="6" strokeDasharray="34 18" className="animate-lane" style={{ animationDirection: 'reverse' }} />
      <g transform="translate(470 214) scale(1.06)"><TowTruck /></g>
    </svg>
  );
}
