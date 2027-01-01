import { isToolSlug, type ToolSlug } from '@repo/shared';
import { ArrowRight, CheckCircle2, Download } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useInRouterContext, useNavigate } from 'react-router';

import successCheckAnimation from '@/assets/lottie/success-check.json';
import { LottieAnimation } from '@/components/LottieAnimation';
import { Button, buttonVariants } from '@/components/ui/button';
import { getToolRoute } from '@/constants/routes';
import { gsap, MOTION_DURATION, MOTION_EASE, prefersReducedMotion, useGSAP } from '@/lib/motion';
import { recordRecentJob } from '@/lib/recentHistory';
import { cn } from '@/lib/utils';
import { CONVERSION_MESSAGES } from '../constants/messages';
import { useObjectUrl } from '../hooks/useObjectUrl';
import type { ConversionResultData } from '../types/conversion.types';
import { formatBytes } from '../utils/formatBytes';
import { setPendingPipelineFile } from '../utils/pipelineStore';
import { MiddleTruncatedName } from './MiddleTruncatedName';

const PIPELINE_PDF_TARGETS: readonly { readonly slug: ToolSlug; readonly label: string }[] = [
  { slug: 'compress-pdf', label: 'Compress' },
  { slug: 'protect-pdf', label: 'Protect' },
  { slug: 'strip-metadata', label: 'Strip Metadata' },
  { slug: 'watermark-pdf', label: 'Watermark' },
  { slug: 'sign-pdf', label: 'Sign' },
  { slug: 'grayscale-pdf', label: 'Grayscale' },
  { slug: 'linearize-pdf', label: 'Linearize' },
  { slug: 'rotate-pdf', label: 'Rotate' },
  { slug: 'organize-pages', label: 'Organize' },
];

function ContinueWithStrip({ result }: { readonly result: ConversionResultData }) {
  const navigate = useNavigate();

  const handleContinue = (targetSlug: ToolSlug) => {
    const file = new File([result.blob], result.fileName, {
      type: result.blob.type || 'application/pdf',
    });
    setPendingPipelineFile(targetSlug, file);
    void navigate(getToolRoute(targetSlug), { viewTransition: true });
  };

  return (
    <div className="border-border space-y-2 border-t pt-4">
      <p className="text-muted-foreground text-xs font-medium">Continue with this PDF</p>
      <div className="flex flex-wrap gap-1.5">
        {PIPELINE_PDF_TARGETS.map((target) => (
          <Button
            key={target.slug}
            data-gsap-pipeline-btn=""
            type="button"
            variant="outline"
            size="sm"
            onClick={() => handleContinue(target.slug)}
            className="group/pipe h-7 gap-1 px-2.5 text-xs"
          >
            <span>{target.label}</span>
            <ArrowRight
              className="size-3 transition-transform duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/pipe:translate-x-0.5"
              aria-hidden="true"
            />
          </Button>
        ))}
      </div>
    </div>
  );
}

export interface ConversionResultProps {
  readonly result: ConversionResultData;
  readonly onReset: () => void;
}

export function ConversionResult({ result, onReset }: ConversionResultProps) {
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const downloadUrl = useObjectUrl(result.blob);
  const inRouter = useInRouterContext();
  const isPdfResult =
    result.fileName.toLowerCase().endsWith('.pdf') || result.blob.type === 'application/pdf';

  useGSAP(
    () => {
      const reduced = prefersReducedMotion();
      const tl = gsap.timeline({
        defaults: {
          ease: MOTION_EASE.enter,
          duration: reduced ? MOTION_DURATION.reduced : 0.36,
        },
      });

      tl.from(rootRef.current, {
        opacity: 0,
        y: reduced ? 0 : 12,
        clearProps: 'transform,opacity',
      });

      const pipelineBtns = rootRef.current?.querySelectorAll('[data-gsap-pipeline-btn]');
      if (pipelineBtns && pipelineBtns.length > 0 && !reduced) {
        tl.from(
          pipelineBtns,
          {
            opacity: 0,
            y: 8,
            duration: 0.28,
            stagger: 0.03,
            ease: MOTION_EASE.enter,
            clearProps: 'transform,opacity',
          },
          '-=0.18',
        );
      }
    },
    { scope: rootRef },
  );

  useEffect(() => {
    headingRef.current?.focus();
    const pathSlug = window.location.pathname.replace(/^\/+/, '').split('/')[0] ?? '';
    if (isToolSlug(pathSlug)) {
      recordRecentJob({
        toolSlug: pathSlug,
        toolTitle: document.title.replace(/\s*-\s*Docify\s*$/i, '') || 'Docify',
        fileName: result.fileName,
        sizeBytes: result.sizeBytes,
      });
    }
  }, [result.fileName, result.sizeBytes]);

  return (
    <div ref={rootRef} className="border-border xs:p-6 space-y-5 rounded-2xl border p-4">
      <div className="flex items-start gap-3">
        <LottieAnimation
          animationData={successCheckAnimation}
          loop={false}
          reducedFrame={47}
          className="mt-0.5 size-7 shrink-0"
          fallback={
            <CheckCircle2 className="text-foreground mt-0.5 size-5 shrink-0" aria-hidden="true" />
          }
        />
        <div className="min-w-0 flex-1 space-y-1">
          <h2 ref={headingRef} tabIndex={-1} className="text-base font-medium outline-none">
            Ready to download
          </h2>
          <div className="text-foreground text-sm">
            <MiddleTruncatedName fileName={result.fileName} />
          </div>
          <p className="text-muted-foreground text-sm tabular-nums">
            {formatBytes(result.sizeBytes)}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        {downloadUrl ? (
          <a
            href={downloadUrl}
            download={result.fileName}
            className={cn(
              buttonVariants({ variant: 'default', size: 'lg' }),
              'group/dl flex-1 gap-2 pointer-coarse:min-h-11',
            )}
          >
            <Download
              className="size-4 transition-transform duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/dl:translate-y-0.5"
              aria-hidden="true"
            />
            <span>{CONVERSION_MESSAGES.download}</span>
          </a>
        ) : null}
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={onReset}
          className="flex-1 pointer-coarse:min-h-11"
        >
          {CONVERSION_MESSAGES.convertAnother}
        </Button>
      </div>

      {inRouter && isPdfResult ? <ContinueWithStrip result={result} /> : null}
    </div>
  );
}
