import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../../hooks/useEnvironment';

export function CountUp({
  value,
  suffix = '',
  duration = 1400,
  className,
  suffixClassName
}: {
  value: number;
  suffix?: string;
  duration?: number;
  className?: string;
  suffixClassName?: string;
}) {
  const containerRef = useRef<HTMLSpanElement>(null);
  const numberRef = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const startedRef = useRef(false);

  useEffect(() => {
    const container = containerRef.current;
    const el = numberRef.current;
    if (!container || !el) return;

    if (reduced) {
      el.textContent = value.toLocaleString('en-US');
      startedRef.current = true;
      return;
    }

    let raf = 0;

    const startAnimation = () => {
      if (startedRef.current) return;
      startedRef.current = true;

      let lastShown = -1;
      const start = performance.now();

      const tick = (now: number) => {
        const elapsed = now - start;
        const t = Math.min(1, elapsed / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const current = t >= 1 ? value : Math.round(value * eased);

        if (current !== lastShown) {
          el.textContent = current.toLocaleString('en-US');
          lastShown = current;
        }

        if (t < 1) {
          raf = requestAnimationFrame(tick);
        }
      };

      raf = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            startAnimation();
            observer.disconnect();
            break;
          }
        }
      },
      {
        threshold: 0.6,
        rootMargin: '0px 0px -60px 0px'
      }
    );

    observer.observe(container);

    return () => {
      observer.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, [value, duration, reduced]);

  const formattedFinal = value.toLocaleString('en-US');

  return (
    <span ref={containerRef} className={className}>
      <span className="relative inline-block">
        <span className="invisible select-none" aria-hidden="true">
          {formattedFinal}
        </span>
        <span ref={numberRef} className="absolute inset-0 text-left tabular-nums">
          0
        </span>
      </span>
      {suffix && <span className={suffixClassName ?? 'ml-0.5'}>{suffix}</span>}
    </span>
  );
}
