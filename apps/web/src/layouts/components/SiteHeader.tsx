import { useRef } from 'react';
import { Link } from 'react-router';

import { SITE_NAME } from '@/config/site';
import { ROUTES } from '@/constants/routes';
import { gsap, MOTION_DURATION, MOTION_EASE, prefersReducedMotion, useGSAP } from '@/lib/motion';
import { CommandPalette } from './CommandPalette';
import { DesktopNav } from './DesktopNav';
import { MobileNav } from './MobileNav';
import { ThemeToggle } from './ThemeToggle';

export function SiteHeader() {
  const headerRef = useRef<HTMLElement | null>(null);

  useGSAP(
    () => {
      const reduced = prefersReducedMotion();
      const headerEl = headerRef.current;
      if (!headerEl) return;

      gsap.from('[data-gsap-header-item]', {
        opacity: 0,
        y: reduced ? 0 : -8,
        duration: reduced ? MOTION_DURATION.reduced : 0.4,
        stagger: reduced ? 0 : 0.05,
        ease: MOTION_EASE.enter,
        clearProps: 'transform,opacity',
      });
    },
    { scope: headerRef },
  );

  return (
    <header
      ref={headerRef}
      className="site-header border-border bg-background/95 sticky top-0 z-30 border-b backdrop-blur-xs"
    >
      <div className="app-container flex h-14 items-center justify-between gap-3">
        <Link
          to={ROUTES.home}
          viewTransition
          data-gsap-header-item=""
          className="text-foreground focus-visible:ring-ring flex shrink-0 items-center gap-2 rounded-md px-1 py-1 text-base font-medium tracking-tight outline-none focus-visible:ring-2"
        >
          <img
            src="/favicon.svg"
            alt=""
            width={24}
            height={24}
            className="size-6 shrink-0"
            aria-hidden="true"
          />
          <span>{SITE_NAME}</span>
        </Link>

        <div data-gsap-header-item="" className="flex items-center gap-1">
          <CommandPalette />
          <DesktopNav />
          <ThemeToggle />
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
