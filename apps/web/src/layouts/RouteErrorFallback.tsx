import { useRef } from 'react';
import { Link } from 'react-router';

import notFoundAnimation from '@/assets/lottie/not-found.json';
import { LottieAnimation } from '@/components/LottieAnimation';
import { Button, buttonVariants } from '@/components/ui/button';
import { ROUTES } from '@/constants/routes';
import { gsap, MOTION_DURATION, MOTION_EASE, prefersReducedMotion, useGSAP } from '@/lib/motion';

export interface RouteErrorFallbackProps {
  readonly resetErrorBoundary?: () => void;
}

export function RouteErrorFallback({ resetErrorBoundary }: RouteErrorFallbackProps) {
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
      <div data-gsap-stagger="" className="mb-4">
        <LottieAnimation animationData={notFoundAnimation} className="size-16" reducedFrame={0} />
      </div>
      <h1 data-gsap-stagger="" className="text-3xl font-medium tracking-tight">
        Something went wrong
      </h1>
      <p data-gsap-stagger="" className="text-muted-foreground mt-3 text-base leading-relaxed">
        The page ran into an unexpected error. Try reloading or return to the tool list.
      </p>
      <div data-gsap-stagger="" className="mt-6 flex flex-wrap gap-3">
        {resetErrorBoundary ? (
          <Button type="button" onClick={resetErrorBoundary}>
            Try again
          </Button>
        ) : null}
        <Link to={ROUTES.home} viewTransition className={buttonVariants({ variant: 'outline' })}>
          Back to tools
        </Link>
      </div>
    </div>
  );
}
