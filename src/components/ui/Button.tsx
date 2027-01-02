import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router';
import { LoaderCircle } from 'lucide-react';

type Variant = 'primary' | 'accent' | 'outline' | 'ghost' | 'danger' | 'light';
type Size = 'sm' | 'md' | 'lg';

const variants: Record<Variant, string> = {
  primary: 'bg-navy text-white hover:bg-navy-800 shadow-xs',
  accent: 'bg-yellow text-navy hover:bg-yellow-dark shadow-xs',
  outline: 'border border-line bg-white text-navy hover:border-navy/35 hover:bg-ground/60',
  ghost: 'text-navy hover:bg-navy/5',
  danger: 'bg-red text-white hover:bg-[#a62722]',
  light: 'border border-white/25 bg-white/[0.06] text-white backdrop-blur-sm hover:bg-white/14',
};
const sizes: Record<Size, string> = {
  sm: 'min-h-9 px-3 text-sm', md: 'min-h-11 px-4 text-[15px]', lg: 'min-h-13 px-6 text-base',
};

export function buttonClass(variant: Variant = 'primary', size: Size = 'md', extra = '') {
  return `inline-flex items-center justify-center gap-2 rounded-lg font-semibold text-center transition-colors active:translate-y-px disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${extra}`;
}

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  /** Renders a router link instead of a button. */
  to?: string;
  children: ReactNode;
}

export function Button({ variant, size, loading, to, className, children, type = 'button', disabled, ...rest }: Props) {
  const cls = buttonClass(variant, size, className);
  if (to) return <Link to={to} className={cls}>{children}</Link>;
  return (
    <button type={type} className={cls} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {loading && <LoaderCircle size={17} className="animate-spin" aria-hidden />}
      {children}
    </button>
  );
}
