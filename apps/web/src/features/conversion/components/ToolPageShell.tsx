import type { ToolDefinition } from '@repo/shared';
import { useRef, type ReactNode } from 'react';

import { SITE_NAME } from '@/config/site';
import { gsap, MOTION_DURATION, MOTION_EASE, prefersReducedMotion, useGSAP } from '@/lib/motion';
import { CONVERSION_MESSAGES } from '../constants/messages';
import { useServerHealth } from '../hooks/useServerHealth';
import { ServerWakingNotice } from './ServerWakingNotice';

export interface ToolPageShellProps {
  readonly tool: ToolDefinition;
  readonly statusMessage?: string;
  readonly children: ReactNode;
}

export function ToolPageShell({ tool, statusMessage = '', children }: ToolPageShellProps) {
  const { isWaking } = useServerHealth();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const isBrowserTool = tool.processedBy === 'browser';
  const processingNotice =
    tool.processedBy === 'browser'
      ? CONVERSION_MESSAGES.processedByBrowser
      : tool.processedBy === 'adobe'
        ? CONVERSION_MESSAGES.processedByAdobe
        : CONVERSION_MESSAGES.processedByServer;

  useGSAP(
    () => {
      const reduced = prefersReducedMotion();
      const tl = gsap.timeline({
        defaults: {
          ease: MOTION_EASE.enter,
          duration: reduced ? MOTION_DURATION.reduced : 0.42,
        },
      });

      tl.from('[data-gsap-tool-header]', {
        opacity: 0,
        y: reduced ? 0 : 12,
        stagger: reduced ? 0 : 0.06,
        clearProps: 'transform,opacity',
      })
        .from(
          '[data-gsap-tool-card-shell]',
          {
            y: reduced ? 0 : 16,
            opacity: reduced ? 0 : 0.05,
            clearProps: 'transform,opacity',
          },
          reduced ? '<' : '<0.06',
        )
        .from(
          '[data-gsap-tool-notice]',
          {
            opacity: 0,
            y: reduced ? 0 : 8,
            duration: reduced ? MOTION_DURATION.reduced : 0.3,
            clearProps: 'transform,opacity',
          },
          reduced ? '<' : '-=0.2',
        );
    },
    { scope: rootRef, dependencies: [tool.slug] },
  );

  return (
    <div ref={rootRef} className="tool-container page-y">
      <title>{`${tool.title} - ${SITE_NAME}`}</title>
      <meta name="description" content={tool.description} />

      <div className="mx-auto mb-8 max-w-3xl space-y-2 text-center sm:space-y-3">
        <h1
          data-gsap-tool-header=""
          className="text-3xl leading-[1.15] font-medium tracking-tight text-balance"
        >
          {tool.title}
        </h1>
        <p
          data-gsap-tool-header=""
          className="text-muted-foreground text-base leading-relaxed text-balance"
        >
          {tool.description}
        </p>
      </div>

      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {statusMessage}
      </div>

      <div
        data-gsap-tool-card-shell=""
        className="sm:bg-card sm:border-border space-y-5 sm:rounded-3xl sm:border sm:p-8"
      >
        {!isBrowserTool && isWaking ? <ServerWakingNotice /> : null}
        {children}
      </div>

      <p data-gsap-tool-notice="" className="text-muted-foreground mt-6 text-center text-sm">
        {processingNotice}
      </p>
    </div>
  );
}
