/** Architectural monogram + wordmark for Al Safa 24x7. */
export function Logo({ dark, className = '' }: { dark?: boolean; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 whitespace-nowrap sm:gap-2.5 ${dark ? 'text-white' : 'text-navy'} ${className}`}>
      <span
        aria-hidden
        className={`grid size-7 place-items-center rounded-lg border transition-colors sm:size-8 ${
          dark
            ? 'border-yellow/35 bg-white/[0.06] text-yellow'
            : 'border-navy/12 bg-navy text-yellow'
        }`}
      >
        <svg viewBox="0 0 24 24" className="size-3.5 sm:size-4" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 19L10.5 5h3L19 19" />
          <path d="M8 14h8" />
        </svg>
      </span>
      <span className="inline-flex items-baseline gap-1.5 sm:gap-2">
        <span className="text-[16px] font-semibold tracking-[-0.025em] sm:text-[18px]">Al Safa</span>
        <span
          className={`font-mono text-[10px] font-semibold tracking-[0.06em] sm:text-[11px] sm:tracking-[0.08em] ${
            dark ? 'text-yellow' : 'text-yellow-dark'
          }`}
        >
          24×7
        </span>
      </span>
    </span>
  );
}
