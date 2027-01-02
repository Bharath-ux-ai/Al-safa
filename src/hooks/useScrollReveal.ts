import { useEffect, useRef, useState } from 'react';

const prefersReduced = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function useInView<T extends HTMLElement = HTMLDivElement>(threshold = 0.08) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(() => prefersReduced());

  useEffect(() => {
    const el = ref.current;
    if (!el || inView) return;
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold, rootMargin: '0px 0px -10% 0px' },
    );
    io.observe(el);

    // Ensure elements near the document bottom always reveal cleanly when reaching page end.
    const onScrollBottom = () => {
      const doc = document.documentElement;
      if (window.innerHeight + window.scrollY >= doc.scrollHeight - 60) {
        setInView(true);
        io.disconnect();
      }
    };
    window.addEventListener('scroll', onScrollBottom, { passive: true });
    onScrollBottom();

    return () => {
      io.disconnect();
      window.removeEventListener('scroll', onScrollBottom);
    };
  }, [inView, threshold]);

  return { ref, inView };
}

/** Returns 0..1 as an element passes through the viewport (0 = entering bottom, 1 = leaving top). */
export function useScrollProgress<T extends HTMLElement = HTMLDivElement>(fallback = 0.5) {
  const ref = useRef<T>(null);
  const [progress, setProgress] = useState(fallback);

  useEffect(() => {
    if (prefersReduced()) {
      setProgress(fallback);
      return;
    }
    let raf = 0;
    const measure = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = window.innerHeight + rect.height;
      const raw = total > 0 ? (window.innerHeight - rect.top) / total : fallback;
      setProgress(Math.min(1, Math.max(0, raw)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [fallback]);

  return { ref, progress };
}
