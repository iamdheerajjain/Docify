import { useEffect, useState } from 'react';

import { prefersReducedMotion, REDUCED_MOTION_QUERY } from '@/lib/motion';

/**
 * React hook that tracks the OS `prefers-reduced-motion: reduce` media query
 * and updates live when the user toggles the setting without reloading.
 */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(prefersReducedMotion);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mq = window.matchMedia(REDUCED_MOTION_QUERY);
    const onChange = (event: MediaQueryListEvent) => {
      setReduced(event.matches);
    };
    mq.addEventListener('change', onChange);
    return () => {
      mq.removeEventListener('change', onChange);
    };
  }, []);

  return reduced;
}
