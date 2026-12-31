import { useEffect, useRef, type ReactNode } from 'react';

import { useReducedMotion } from '@/hooks/useReducedMotion';

export interface LottieAnimationProps {
  readonly animationData: object;
  readonly className?: string;
  readonly loop?: boolean;
  readonly autoplay?: boolean;
  readonly speed?: number;
  /** Frame to display statically when `prefers-reduced-motion: reduce` is active. */
  readonly reducedFrame?: number;
  /** Rendered in environments where Lottie cannot run (e.g. jsdom without canvas/matchMedia). */
  readonly fallback?: ReactNode;
}

interface LottiePlayerInstance {
  setSpeed: (speed: number) => void;
  play: () => void;
  goToAndStop: (value: number, isFrame?: boolean) => void;
  destroy: () => void;
}

/**
 * Lightweight, offline-bundled SVG Lottie player powered by `lottie_light` (lazy-loaded).
 * Automatically honors `prefers-reduced-motion: reduce` (including live OS toggles) by
 * freezing on `reducedFrame`, cleans up via `destroy()` on unmount, and renders `fallback`
 * in jsdom environments.
 */
export function LottieAnimation({
  animationData,
  className,
  loop = true,
  autoplay = true,
  speed = 1,
  reducedFrame = 0,
  fallback = null,
}: LottieAnimationProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const instanceRef = useRef<LottiePlayerInstance | null>(null);
  const reduced = useReducedMotion();
  const canRender =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    typeof document !== 'undefined';

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !canRender) return;

    let active = true;

    void import('lottie-web/build/player/lottie_light')
      .then((mod) => {
        if (!active || !containerRef.current) return;
        const player = mod.default;
        const instance = player.loadAnimation({
          container: containerRef.current,
          renderer: 'svg',
          loop: reduced ? false : loop,
          autoplay: reduced ? false : autoplay,
          animationData,
        });
        instance.setSpeed(speed);
        if (reduced) {
          instance.goToAndStop(reducedFrame, true);
        }
        instanceRef.current = instance;
      })
      .catch(() => {
        // Ignore player initialization errors in restricted environments.
      });

    return () => {
      active = false;
      instanceRef.current?.destroy();
      instanceRef.current = null;
    };
  }, [animationData, autoplay, canRender, loop, reduced, reducedFrame, speed]);

  if (!canRender) {
    return <>{fallback}</>;
  }

  return <div ref={containerRef} aria-hidden="true" className={className} />;
}
