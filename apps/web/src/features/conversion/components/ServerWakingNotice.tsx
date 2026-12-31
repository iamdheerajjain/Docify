import { Clock } from 'lucide-react';
import { useRef } from 'react';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { gsap, MOTION_DURATION, MOTION_EASE, prefersReducedMotion, useGSAP } from '@/lib/motion';
import { CONVERSION_MESSAGES } from '../constants/messages';

export function ServerWakingNotice() {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      if (!rootRef.current) return;
      const reduced = prefersReducedMotion();
      gsap.from(rootRef.current, {
        opacity: 0,
        y: reduced ? 0 : -6,
        duration: reduced ? MOTION_DURATION.reduced : 0.28,
        ease: MOTION_EASE.enter,
        clearProps: 'transform,opacity',
      });
    },
    { scope: rootRef },
  );

  return (
    <div ref={rootRef}>
      <Alert role="status">
        <Clock className="size-4" aria-hidden="true" />
        <AlertDescription>{CONVERSION_MESSAGES.serverWaking}</AlertDescription>
      </Alert>
    </div>
  );
}
