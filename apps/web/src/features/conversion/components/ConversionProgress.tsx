import { useRef } from 'react';

import processingSpinnerAnimation from '@/assets/lottie/processing-spinner.json';
import { LottieAnimation } from '@/components/LottieAnimation';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Spinner } from '@/components/ui/spinner';
import { gsap, MOTION_DURATION, MOTION_EASE, prefersReducedMotion, useGSAP } from '@/lib/motion';
import { CONVERSION_MESSAGES } from '../constants/messages';

export interface ConversionProgressProps {
  readonly status: 'uploading' | 'converting';
  readonly percent?: number;
  readonly onCancel: () => void;
}

export function ConversionProgress({ status, percent = 0, onCancel }: ConversionProgressProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      if (!rootRef.current) return;
      const reduced = prefersReducedMotion();
      gsap.from(rootRef.current, {
        opacity: 0,
        y: reduced ? 0 : 10,
        duration: reduced ? MOTION_DURATION.reduced : 0.3,
        ease: MOTION_EASE.enter,
        clearProps: 'transform,opacity',
      });
    },
    { scope: rootRef },
  );

  return (
    <div ref={rootRef} className="border-border space-y-4 rounded-2xl border p-6">
      {status === 'uploading' ? (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">Uploading</span>
            <span className="text-muted-foreground tabular-nums">{percent}%</span>
          </div>
          <Progress value={percent} aria-label="Upload progress" />
        </div>
      ) : (
        <div className="flex items-center gap-3 text-sm font-medium">
          <LottieAnimation
            animationData={processingSpinnerAnimation}
            className="size-5 shrink-0"
            reducedFrame={15}
            fallback={<Spinner className="size-4" aria-hidden="true" />}
          />
          <span>{CONVERSION_MESSAGES.converting}</span>
        </div>
      )}
      <Button
        type="button"
        variant="outline"
        size="lg"
        onClick={onCancel}
        className="w-full pointer-coarse:min-h-11"
      >
        {CONVERSION_MESSAGES.cancel}
      </Button>
    </div>
  );
}
