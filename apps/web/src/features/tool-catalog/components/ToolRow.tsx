import type { ToolDefinition } from '@repo/shared';
import { Link } from 'react-router';

import { getToolRoute } from '@/constants/routes';
import { GROUP_ICON_TILE_STYLES } from '../constants/groupStyles';
import { ToolIcon } from './ToolIcon';

export interface ToolRowProps {
  readonly tool: ToolDefinition;
}

export function ToolRow({ tool }: ToolRowProps) {
  return (
    <Link
      to={getToolRoute(tool.slug)}
      className="border-border bg-card hover:bg-muted/60 hover:border-foreground/15 focus-visible:ring-ring flex h-full items-start gap-[clamp(0.625rem,1vw,0.875rem)] rounded-xl border p-[clamp(0.875rem,1.35vw,1.35rem)] transition-[background-color,border-color] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] outline-none focus-visible:ring-2 sm:flex-col pointer-coarse:min-h-11"
    >
      <div
        className={`shrink-0 rounded-lg p-[clamp(0.5rem,0.8vw,0.7rem)] ${GROUP_ICON_TILE_STYLES[tool.group]}`}
      >
        <ToolIcon slug={tool.slug} className="size-4.5" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-foreground text-base leading-snug font-medium">{tool.title}</div>
        <p className="text-muted-foreground mt-1 text-sm leading-relaxed">{tool.description}</p>
      </div>
    </Link>
  );
}
