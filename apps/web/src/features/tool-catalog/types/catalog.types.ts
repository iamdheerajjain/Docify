import type { ToolDefinition, ToolGroup } from '@repo/shared';

export interface ToolGroupSection {
  readonly group: ToolGroup;
  readonly label: string;
  readonly shortLabel: string;
  readonly tools: readonly ToolDefinition[];
}
