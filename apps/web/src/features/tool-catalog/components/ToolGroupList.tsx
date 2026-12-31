import { Separator } from '@/components/ui/separator';
import type { ToolGroupSection } from '../types/catalog.types';
import { ToolRow } from './ToolRow';

export interface ToolGroupListProps {
  readonly groups: readonly ToolGroupSection[];
}

export function ToolGroupList({ groups }: ToolGroupListProps) {
  return (
    <div className="space-y-[clamp(2rem,4dvh,3rem)]">
      {groups.map((section) => (
        <section key={section.group} aria-labelledby={`group-${section.group}`}>
          <h2 id={`group-${section.group}`} className="text-lg font-medium tracking-tight">
            {section.label}
          </h2>
          <Separator className="mt-3 mb-4" />
          <div className="tool-grid">
            {section.tools.map((tool) => (
              <ToolRow key={tool.slug} tool={tool} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
