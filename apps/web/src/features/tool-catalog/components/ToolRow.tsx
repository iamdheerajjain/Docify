import type { ToolDefinition } from '@repo/shared';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';

import { getToolRoute } from '@/constants/routes';
import { GROUP_ICON_TILE_STYLES } from '../constants/groupStyles';
import { TOOL_CONVERSION_PAIRS } from '../constants/toolIcons';
import { ToolIcon } from './ToolIcon';

export interface ToolRowProps {
  readonly tool: ToolDefinition;
}

export function ToolRow({ tool }: ToolRowProps) {
  const pair = TOOL_CONVERSION_PAIRS[tool.slug];

  return (
    <Link
      to={getToolRoute(tool.slug)}
      viewTransition
      data-gsap-tool-card=""
      className="group/tool micro-press micro-card-shadow border-border bg-card hover:bg-muted/50 hover:border-foreground/15 focus-visible:ring-ring flex h-full items-start gap-3 rounded-3xl border p-5 outline-none focus-visible:ring-2 sm:flex-col pointer-coarse:min-h-11"
    >
      {pair ? (
        <div
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 ${GROUP_ICON_TILE_STYLES[tool.group]}`}
          aria-hidden="true"
        >
          {(() => {
            const [FromIcon, ToIcon] = pair;
            return (
              <>
                <FromIcon strokeWidth={1.5} className="size-4" />
                <ArrowRight strokeWidth={1.5} className="size-3 opacity-60" />
                <ToIcon strokeWidth={1.5} className="size-4" />
              </>
            );
          })()}
        </div>
      ) : (
        <div className={`shrink-0 rounded-full p-2.5 ${GROUP_ICON_TILE_STYLES[tool.group]}`}>
          <ToolIcon slug={tool.slug} className="size-4" />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <div className="text-foreground text-base leading-snug font-medium">{tool.title}</div>
        <p className="text-muted-foreground mt-1 text-sm leading-relaxed">{tool.description}</p>
      </div>
    </Link>
  );
}
