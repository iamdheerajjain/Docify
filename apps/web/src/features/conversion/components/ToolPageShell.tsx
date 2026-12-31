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
  const processingNotice =
    tool.processedBy === 'adobe'
      ? CONVERSION_MESSAGES.processedByAdobe
      : CONVERSION_MESSAGES.processedByServer;

  return (
    <div className="xs:px-4 mx-auto w-full max-w-xl px-3 py-8 md:px-6 lg:max-w-2xl">
      <title>{`${tool.title} - ${SITE_NAME}`}</title>
      <meta name="description" content={tool.description} />

      <div className="mb-8 space-y-2 text-center">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl lg:text-4xl">
          {tool.title}
        </h1>
        <p className="text-muted-foreground text-base leading-relaxed">{tool.description}</p>
      </div>

      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {statusMessage}
      </div>

      <div className="space-y-5">
        {isWaking ? <ServerWakingNotice /> : null}
        {children}
      </div>

      <p className="text-muted-foreground mt-8 text-center text-sm">{processingNotice}</p>
    </div>
  );
}
