import type { ToolDefinition } from '@repo/shared';
import { Link } from 'react-router';

import { getToolRoute } from '@/constants/routes';
import { ToolIcon } from './ToolIcon';

export interface ToolRowProps {
  readonly tool: ToolDefinition;
}

export function ToolRow({ tool }: ToolRowProps) {
  return (
    <Link
      to={getToolRoute(tool.slug)}
      className="border-border bg-card hover:border-primary/40 hover:bg-muted/50 focus-visible:ring-ring flex h-full items-start gap-3 rounded-xl border p-4 transition-all outline-none hover:shadow-sm focus-visible:ring-2 sm:flex-col sm:gap-3 sm:p-5 pointer-coarse:min-h-11"
    >
      <div className="bg-muted text-foreground shrink-0 rounded-lg p-2.5">
        <ToolIcon slug={tool.slug} className="size-5" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-foreground text-base leading-snug font-medium">{tool.title}</div>
        <p className="text-muted-foreground mt-1 text-sm leading-relaxed">{tool.description}</p>
      </div>
    </Link>
  );
}
