import { useRef } from 'react';
import { Outlet, useLocation } from 'react-router';

import { useServerHealth } from '@/features/conversion';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
import { gsap, MOTION_DURATION, MOTION_EASE, prefersReducedMotion, useGSAP } from '@/lib/motion';
import { OfflineBanner } from './components/OfflineBanner';
import { SiteFooter } from './components/SiteFooter';
import { SiteHeader } from './components/SiteHeader';

export function RootLayout() {
  useServerHealth();
  const { pathname } = useLocation();
  const mainRef = useRef<HTMLDivElement | null>(null);

  useSmoothScroll(pathname);

  useGSAP(
    () => {
      const el = mainRef.current;
      if (!el) return;
      // When the browser runs a native View Transition on route change, let ::view-transition-*
      // handle the crossfade/exit+enter so we never double-animate opacity.
      if (typeof document !== 'undefined' && 'startViewTransition' in document) {
        return;
      }
      const reduced = prefersReducedMotion();
      gsap.fromTo(el, reduced ? { opacity: 0 } : { opacity: 0, y: 12 }, {
        opacity: 1,
        y: 0,
        duration: reduced ? MOTION_DURATION.reduced : 0.3,
        ease: MOTION_EASE.enter,
        clearProps: 'transform,opacity',
      });
    },
    { scope: mainRef, dependencies: [pathname], revertOnUpdate: true },
  );

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main-content"
        className="bg-background text-foreground focus:ring-ring sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:px-4 focus:py-2 focus:ring-2"
      >
        Skip to main content
      </a>
      <SiteHeader />
      <OfflineBanner />
      <main id="main-content" className="page-vt-content flex-1">
        <div ref={mainRef} key={pathname}>
          <Outlet />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
