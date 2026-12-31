import { useRef } from 'react';
import { Link } from 'react-router';

import notFoundAnimation from '@/assets/lottie/not-found.json';
import { LottieAnimation } from '@/components/LottieAnimation';
import { buttonVariants } from '@/components/ui/button';
import { SITE_NAME } from '@/config/site';
import { ROUTES } from '@/constants/routes';
import { gsap, MOTION_DURATION, MOTION_EASE, prefersReducedMotion, useGSAP } from '@/lib/motion';

export default function NotFoundPage() {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const reduced = prefersReducedMotion();
      gsap.from('[data-gsap-stagger]', {
        opacity: 0,
        y: reduced ? 0 : 14,
        duration: reduced ? MOTION_DURATION.reduced : 0.42,
        stagger: reduced ? 0 : 0.07,
        ease: MOTION_EASE.enter,
        clearProps: 'transform,opacity',
      });
    },
    { scope: rootRef },
  );

  return (
    <div ref={rootRef} className="prose-container py-[clamp(3rem,10dvh,6rem)]">
      <title>{`Page not found - ${SITE_NAME}`}</title>
      <meta name="description" content="The page you requested could not be found." />

      <div data-gsap-stagger="" className="mb-4">
        <LottieAnimation animationData={notFoundAnimation} className="size-16" reducedFrame={0} />
      </div>
      <h1 data-gsap-stagger="" className="text-3xl font-medium tracking-tight">
        Page not found
      </h1>
      <p data-gsap-stagger="" className="text-muted-foreground mt-3 text-base leading-relaxed">
        The link may be outdated or the tool may not exist.
      </p>
      <div data-gsap-stagger="" className="mt-6">
        <Link to={ROUTES.home} viewTransition className={buttonVariants({ variant: 'outline' })}>
          Back to all tools
        </Link>
      </div>
    </div>
  );
}
