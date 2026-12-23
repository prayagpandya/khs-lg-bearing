import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Native 1:1 hardware-accelerated browser scrolling (zero wheel/touch interception lag),
 * with instant scroll-to-top on route navigation.
 */
export function useSmoothScroll(): void {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname]);
}

/** Modal helper hooks retained as no-ops since modals lock body overflow directly */
export function stopSmoothScroll(): void {}

export function startSmoothScroll(): void {}