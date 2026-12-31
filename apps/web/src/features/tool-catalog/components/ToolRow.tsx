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
      viewTransition
      data-gsap-tool-card=""
      className="group/tool micro-press micro-card-shadow border-border bg-card hover:bg-muted/50 hover:border-foreground/15 focus-visible:ring-ring flex h-full items-start gap-3 rounded-3xl border p-5 outline-none focus-visible:ring-2 sm:flex-col pointer-coarse:min-h-11"
    >
      <div className={`shrink-0 rounded-full p-2.5 ${GROUP_ICON_TILE_STYLES[tool.group]}`}>
        <ToolIcon slug={tool.slug} className="size-4" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-foreground text-base leading-snug font-medium">{tool.title}</div>
        <p className="text-muted-foreground mt-1 text-sm leading-relaxed">{tool.description}</p>
      </div>
    </Link>
  );
}
