import type { ToolDefinition } from '@repo/shared';

import {
  TOOL_GROUP_LABELS,
  TOOL_GROUP_ORDER,
  TOOL_GROUP_SHORT_LABELS,
} from '../constants/groupLabels';
import type { ToolGroupSection } from '../types/catalog.types';

export function groupTools(tools: readonly ToolDefinition[]): readonly ToolGroupSection[] {
  return TOOL_GROUP_ORDER.map((group) => ({
    group,
    label: TOOL_GROUP_LABELS[group],
    shortLabel: TOOL_GROUP_SHORT_LABELS[group],
    tools: tools.filter((tool) => tool.group === group),
  }));
}
