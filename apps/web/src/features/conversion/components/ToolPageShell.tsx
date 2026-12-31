import type { ToolDefinition } from '@repo/shared';
import type { ReactNode } from 'react';

import { SITE_NAME } from '@/config/site';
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
  const isBrowserTool = tool.processedBy === 'browser';
  const processingNotice =
    tool.processedBy === 'browser'
      ? CONVERSION_MESSAGES.processedByBrowser
      : tool.processedBy === 'adobe'
        ? CONVERSION_MESSAGES.processedByAdobe
        : CONVERSION_MESSAGES.processedByServer;

  return (
    <div className="tool-container page-y">
      <title>{`${tool.title} - ${SITE_NAME}`}</title>
      <meta name="description" content={tool.description} />

      <div className="mx-auto mb-[clamp(1.5rem,3.5dvh,2.5rem)] max-w-2xl space-y-2 text-center sm:space-y-3">
        <h1 className="text-3xl leading-[1.15] font-semibold tracking-tight">{tool.title}</h1>
        <p className="text-muted-foreground text-base leading-relaxed">{tool.description}</p>
      </div>

      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {statusMessage}
      </div>

      <div className="sm:bg-card sm:border-border space-y-5 sm:rounded-xl sm:border sm:p-[clamp(1.25rem,2.5vw,2rem)]">
        {!isBrowserTool && isWaking ? <ServerWakingNotice /> : null}
        {children}
      </div>

      <p className="text-muted-foreground mt-[clamp(1.5rem,3dvh,2rem)] text-center text-sm">
        {processingNotice}
      </p>
    </div>
  );
}
