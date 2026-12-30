import type { VehicleType } from '@/types';

const bodies: Record<Exclude<VehicleType, 'motorcycle' | 'auto'>, { body: string; glass: string; wheels: [number, number] }> = {
  hatchback: { body: 'M6 44c0-9 3-13 10-15l12-3 14-15c3-3 7-5 12-5h26c6 0 10 2 14 6l13 14 12 3c7 2 9 5 9 11v6c0 3-2 5-5 5H11c-3 0-5-2-5-5z', glass: 'M36 26 46 15c2-2 4-3 7-3h10v14zM68 12h11c5 0 8 1 11 4l9 10H68z', wheels: [30, 98] },
  sedan: { body: 'M4 45c0-8 3-12 9-14l17-4 15-13c4-4 8-5 13-5h20c7 0 11 2 16 6l13 12 13 3c6 2 8 5 8 11v5c0 3-2 5-5 5H9c-3 0-5-2-5-5z', glass: 'M40 27l10-9c3-2 5-3 9-3h5v12zM70 15h8c5 0 8 1 12 4l9 8H70z', wheels: [30, 100] },
  suv: { body: 'M6 42V22C6 11 10 5 20 5h56c7 0 11 2 15 7l12 13 14 3c6 2 8 5 8 11v7c0 3-2 5-5 5H11c-3 0-5-2-5-5z', glass: 'M14 24v-5c0-5 2-8 7-8h16v13zM43 11h20v13H43zM69 11h7c4 0 7 1 9 4l8 9H69z', wheels: [30, 98] },
  van: { body: 'M6 44V10c0-5 2-7 7-7h70c6 0 10 2 13 7l12 17 9 3c5 2 7 5 7 10v6c0 3-2 5-5 5H11c-3 0-5-2-5-5z', glass: 'M82 10h2c4 0 6 1 8 4l9 13H82z', wheels: [28, 98] },
};

/** Side-on silhouette for a vehicle type. */
export function VehicleArt({ type, className = 'h-14' }: { type: VehicleType; className?: string }) {
  if (type === 'motorcycle') {
    return (
      <svg viewBox="0 0 130 64" className={className} aria-hidden fill="none" stroke="#101b2d" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="28" cy="44" r="15" /><circle cx="102" cy="44" r="15" /><path d="M28 44 46 26h34l22 18M80 26l-6-14h-9" /><path d="M46 26h36l-8 18H54z" fill="#2563eb" stroke="#2563eb" /><path d="M30 23h20" stroke="#101b2d" strokeWidth="7" />
      </svg>
    );
  }
  if (type === 'auto') {
    return (
      <svg viewBox="0 0 130 64" className={className} aria-hidden>
        <path d="M18 28C18 12 26 6 44 6h36c10 0 14 4 18 14l4 10H18z" fill="#f5b82e" /><path d="M18 30h84l8 10v10H18z" fill="#12805c" /><path d="M78 12h4c6 0 8 3 10 8l4 10H78z" fill="#dbe6fb" />
        {[36, 100].map((x) => <g key={x}><circle cx={x} cy="51" r="10" fill="#101b2d" /><circle cx={x} cy="51" r="4" fill="#dde3ee" /></g>)}
      </svg>
    );
  }
  const v = bodies[type];
  return (
    <svg viewBox="0 0 130 64" className={className} aria-hidden>
      <path d={v.body} fill="#2563eb" /><path d={v.glass} fill="#dbe6fb" /><rect x="118" y="32" width="7" height="6" rx="2" fill="#f5b82e" />
      {v.wheels.map((x) => <g key={x}><circle cx={x} cy="50" r="11.5" fill="#101b2d" stroke="#fff" strokeWidth="2" /><circle cx={x} cy="50" r="4.5" fill="#dde3ee" /></g>)}
    </svg>
  );
}
