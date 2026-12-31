import { AlertCircle } from 'lucide-react';
import { useRef } from 'react';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import type { ApiError } from '@/lib/http';
import { gsap, MOTION_DURATION, MOTION_EASE, prefersReducedMotion, useGSAP } from '@/lib/motion';
import { CONVERSION_MESSAGES } from '../constants/messages';

export interface ConversionErrorProps {
  readonly error: ApiError;
  readonly onRetry: () => void;
}

export function ConversionError({ error, onRetry }: ConversionErrorProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const showQuotaFallback = error.code === 'QUOTA_EXCEEDED';
  const showRateHint = error.code === 'RATE_LIMITED' || error.code === 'SERVER_BUSY';

  useGSAP(
    () => {
      if (!rootRef.current) return;
      const reduced = prefersReducedMotion();
      if (reduced) {
        gsap.from(rootRef.current, {
          opacity: 0,
          duration: MOTION_DURATION.reduced,
          ease: MOTION_EASE.enter,
          clearProps: 'opacity',
        });
        return;
      }
      const tl = gsap.timeline();
      tl.from(rootRef.current, {
        opacity: 0,
        y: 8,
        duration: 0.28,
        ease: MOTION_EASE.enter,
        clearProps: 'transform,opacity',
      }).fromTo(
        rootRef.current,
        { x: -4 },
        {
          x: 0,
          duration: 0.32,
          ease: 'elastic.out(1, 0.3)',
          clearProps: 'transform',
        },
        '-=0.14',
      );
    },
    { scope: rootRef, dependencies: [error.code, error.message] },
  );

  return (
    <div ref={rootRef}>
      <Alert className="border-foreground/40">
        <AlertCircle className="size-4" aria-hidden="true" />
        <AlertTitle>
          {showQuotaFallback
            ? 'Monthly cloud quota reached'
            : showRateHint
              ? 'Temporarily busy'
              : 'Conversion failed'}
        </AlertTitle>
        <AlertDescription className="space-y-3">
          <p>{error.message}</p>
          {showQuotaFallback ? (
            <p className="text-muted-foreground text-xs">
              Tip: Switch to a local or browser-based tool to keep converting without Adobe quota.
            </p>
          ) : null}
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={onRetry}
            className="pointer-coarse:min-h-11"
          >
            {CONVERSION_MESSAGES.tryAgain}
          </Button>
        </AlertDescription>
      </Alert>
    </div>
  );
}
