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
      className="hover:bg-muted focus-visible:ring-ring flex items-start gap-3 rounded-lg px-2 py-3 transition-colors outline-none focus-visible:ring-2 pointer-coarse:min-h-11"
    >
      <ToolIcon slug={tool.slug} className="text-muted-foreground mt-0.5 size-5 shrink-0" />
      <div className="min-w-0 flex-1">
        <div className="text-foreground text-base leading-snug font-medium">{tool.title}</div>
        <p className="text-muted-foreground mt-0.5 text-sm leading-relaxed">{tool.description}</p>
      </div>
    </Link>
  );
}
