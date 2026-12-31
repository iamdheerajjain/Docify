import { Fragment } from 'react';

import { Separator } from '@/components/ui/separator';
import type { ToolGroupSection } from '../types/catalog.types';
import { ToolRow } from './ToolRow';

export interface ToolGroupListProps {
  readonly groups: readonly ToolGroupSection[];
}

export function ToolGroupList({ groups }: ToolGroupListProps) {
  return (
    <div className="space-y-10">
      {groups.map((section) => (
        <section key={section.group} aria-labelledby={`group-${section.group}`}>
          <h2 id={`group-${section.group}`} className="text-lg font-semibold sm:text-xl">
            {section.label}
          </h2>
          <Separator className="mt-3 mb-1" />
          <div className="grid grid-cols-1 md:grid-cols-2 md:gap-x-6">
            {section.tools.map((tool, index) => (
              <Fragment key={tool.slug}>
                <div className="flex flex-col">
                  <ToolRow tool={tool} />
                  {index < section.tools.length - 1 ? <Separator className="md:hidden" /> : null}
                </div>
              </Fragment>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
