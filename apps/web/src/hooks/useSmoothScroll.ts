import Lenis from 'lenis';
import { useEffect, useRef } from 'react';

import { gsap, REDUCED_MOTION_QUERY, ScrollTrigger } from '@/lib/motion';

/**
 * Initializes Lenis smooth scrolling synchronized with GSAP's ticker and ScrollTrigger.
 * Respects `prefers-reduced-motion: reduce` (including live OS setting toggles) by skipping
 * smooth-scroll hijacking and using native scroll.
 */
export function useSmoothScroll(pathname: string): void {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }

    const mq = window.matchMedia(REDUCED_MOTION_QUERY);
    let tickerCallback: ((time: number) => void) | null = null;

    const start = () => {
      if (lenisRef.current || mq.matches) return;
      const lenis = new Lenis({
        duration: 1.05,
        smoothWheel: true,
        touchMultiplier: 1.1,
      });
      lenisRef.current = lenis;
      lenis.on('scroll', ScrollTrigger.update);
      tickerCallback = (time: number) => {
        lenis.raf(time * 1000);
      };
      gsap.ticker.add(tickerCallback);
      gsap.ticker.lagSmoothing(0);
    };

    const stop = () => {
      if (tickerCallback) {
        gsap.ticker.remove(tickerCallback);
        tickerCallback = null;
      }
      if (lenisRef.current) {
        lenisRef.current.destroy();
        lenisRef.current = null;
      }
    };

    const onPreferenceChange = () => {
      if (mq.matches) {
        stop();
      } else {
        start();
      }
    };

    start();
    mq.addEventListener('change', onPreferenceChange);

    return () => {
      mq.removeEventListener('change', onPreferenceChange);
      stop();
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else if (typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, left: 0 });
    }
    if (typeof window.matchMedia === 'function') {
      const rafId = window.requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });
      return () => window.cancelAnimationFrame(rafId);
    }
    return undefined;
  }, [pathname]);
}
