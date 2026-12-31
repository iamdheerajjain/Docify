import { TOOL_DEFINITIONS } from '@repo/shared';
import { useMemo } from 'react';

import type { ToolGroupSection } from '../types/catalog.types';
import { groupTools } from '../utils/groupTools';

export function useToolGroups(): readonly ToolGroupSection[] {
  return useMemo(() => groupTools(TOOL_DEFINITIONS), []);
}
