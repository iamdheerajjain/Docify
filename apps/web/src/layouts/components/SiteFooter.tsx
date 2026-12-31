import { useRef } from 'react';
import { Link } from 'react-router';

import { Separator } from '@/components/ui/separator';
import { SITE_NAME } from '@/config/site';
import { ROUTES } from '@/constants/routes';
import {
  canRunScrollTrigger,
  gsap,
  MOTION_DURATION,
  MOTION_EASE,
  prefersReducedMotion,
  useGSAP,
} from '@/lib/motion';

export function SiteFooter() {
  const footerRef = useRef<HTMLElement | null>(null);

  useGSAP(
    () => {
      const el = footerRef.current;
      if (!el || !canRunScrollTrigger()) return;
      const reduced = prefersReducedMotion();
      gsap.from(el.querySelectorAll('[data-gsap-footer-item]'), {
        opacity: 0,
        y: reduced ? 0 : 10,
        duration: reduced ? MOTION_DURATION.reduced : 0.4,
        stagger: reduced ? 0 : 0.06,
        ease: MOTION_EASE.enter,
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 98%',
          once: true,
        },
      });
    },
    { scope: footerRef },
  );

  return (
    <footer ref={footerRef} className="mt-auto">
      <Separator />
      <div className="app-container flex h-14 flex-wrap items-center justify-between gap-3 text-sm">
        <p data-gsap-footer-item="" className="text-muted-foreground">
          {SITE_NAME}
        </p>
        <Link
          data-gsap-footer-item=""
          to={ROUTES.privacy}
          viewTransition
          className="micro-link text-foreground focus-visible:ring-ring rounded-sm outline-none focus-visible:ring-2"
        >
          Privacy
        </Link>
      </div>
    </footer>
  );
}
