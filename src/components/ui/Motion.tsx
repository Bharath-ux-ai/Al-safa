import { useEffect, useState, type ReactNode } from 'react';
import { useInView, useScrollProgress } from '@/hooks/useScrollReveal';

type Variant = 'up' | 'down' | 'start' | 'end' | 'scale';

const hiddenStyles: Record<Variant, string> = {
  up: 'opacity-0 translate-y-10 scale-[0.97]',
  down: 'opacity-0 -translate-y-10 scale-[0.97]',
  start: 'opacity-0 -translate-x-8 scale-[0.98] rtl:translate-x-8',
  end: 'opacity-0 translate-x-8 scale-[0.98] rtl:-translate-x-8',
  scale: 'opacity-0 scale-[0.92]',
};

export function Reveal({
  children,
  variant = 'up',
  delay = 0,
  className = '',
}: {
  children: ReactNode;
  variant?: Variant;
  delay?: number;
  className?: string;
}) {
  const { ref, inView } = useInView();
  return (
    <div
      ref={ref}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      className={`transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform ${
        inView ? 'translate-x-0 translate-y-0 scale-100 opacity-100' : hiddenStyles[variant]
      } ${className}`}
    >
      {children}
    </div>
  );
}

/** Continuous scroll-scrubbed scale, vertical rise, and opacity arrival right into viewport center. */
export function ScrollScale({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  const { ref, progress } = useScrollProgress<HTMLDivElement>(1);
  const enter = Math.min(1, Math.max(0, (progress - 0.04) / 0.36));
  const eased = 1 - Math.pow(1 - enter, 2.2);
  const scale = 0.89 + eased * 0.11;
  const shiftY = (1 - eased) * 44;
  const opacity = 0.25 + eased * 0.75;

  return (
    <div
      ref={ref}
      style={{
        opacity,
        transform: `translate3d(0, ${shiftY.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`,
      }}
      className={`will-change-transform ${className}`}
    >
      {children}
    </div>
  );
}

/** Scroll-scrubbed lateral band that glides horizontally in sync with vertical scroll. */
export function ScrollTrack({
  children,
  direction = -1,
  className = '',
}: {
  children: ReactNode;
  direction?: 1 | -1;
  className?: string;
}) {
  const { ref, progress } = useScrollProgress<HTMLDivElement>(0.5);
  const shiftPx = (progress - 0.5) * 140 * direction;

  return (
    <div ref={ref} className={`overflow-x-clip ${className}`}>
      <div
        style={{ transform: `translate3d(${shiftPx.toFixed(1)}px, 0, 0)` }}
        className="will-change-transform"
      >
        {children}
      </div>
    </div>
  );
}

/** Scroll-drawn champagne hairline divider tied directly to viewport scroll progress. */
export function ScrollRule({ className = '' }: { className?: string }) {
  const { ref, progress } = useScrollProgress<HTMLSpanElement>(1);
  const ratio = Math.min(1, Math.max(0.12, (progress - 0.05) * 2.4));
  return (
    <span
      ref={ref}
      aria-hidden
      style={{ transform: `scaleX(${ratio.toFixed(3)})` }}
      className={`block h-[2px] origin-left rounded-full bg-yellow-dark will-change-transform rtl:origin-right ${className}`}
    />
  );
}

export function CountUp({
  end,
  prefix = '',
  suffix = '',
  duration = 1000,
}: {
  end: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
}) {
  const { ref, inView } = useInView<HTMLSpanElement>(0.12);
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setValue(end);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setValue(Math.round(end * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, end, duration]);

  return (
    <span ref={ref} className="tnum">
      {prefix}
      {value}
      {suffix}
    </span>
  );
}

export function ParallaxImage({
  src,
  alt,
  className = '',
  imgClassName = '',
  strength = 64,
  overlay,
  children,
}: {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  strength?: number;
  overlay?: string;
  children?: ReactNode;
}) {
  const { ref, progress } = useScrollProgress<HTMLDivElement>(0.5);
  const shift = (progress - 0.5) * strength * 2;
  return (
    <div ref={ref} className={`relative overflow-hidden bg-navy ${className}`}>
      <img
        src={src}
        alt={alt}
        loading="lazy"
        style={{ transform: `translate3d(0, ${shift.toFixed(1)}px, 0) scale(1.22)` }}
        className={`h-full w-full object-cover will-change-transform ${imgClassName}`}
      />
      {overlay && <div aria-hidden className={`pointer-events-none absolute inset-0 ${overlay}`} />}
      {children}
    </div>
  );
}

export function ScrollProgressBar() {
  const [pct, setPct] = useState(0);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      setPct(max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <div
      aria-hidden
      className={`pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px] bg-transparent transition-opacity duration-300 ${
        pct > 0.5 ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div
        className="h-full bg-gradient-to-r from-yellow-dark via-yellow to-yellow-soft transition-[width] duration-75"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
