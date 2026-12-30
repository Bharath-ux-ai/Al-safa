/** Wordmark: the name beside a yellow commercial number plate, the plate every tow truck wears. */
export function Logo({ dark, className = '' }: { dark?: boolean; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 text-lg font-extrabold tracking-tight whitespace-nowrap ${dark ? 'text-white' : 'text-navy'} ${className}`}>
      Al Safa
      <span className="rounded-[5px] border-[1.5px] border-navy bg-yellow px-1.5 text-[15px] leading-6 tracking-normal text-navy">24x7</span>
    </span>
  );
}
