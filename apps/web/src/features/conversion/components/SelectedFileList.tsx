import { X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import type { SelectedFileItem } from '../types/conversion.types';
import { formatBytes } from '../utils/formatBytes';
import { MiddleTruncatedName } from './MiddleTruncatedName';

export interface SelectedFileListProps {
  readonly items: readonly SelectedFileItem[];
  readonly onRemove: (id: string) => void;
}

export function SelectedFileList({ items, onRemove }: SelectedFileListProps) {
  return (
    <ul className="border-border divide-border rounded-lg border">
      {items.map((item, index) => (
        <li key={item.id}>
          {index > 0 ? <Separator /> : null}
          <div className="flex items-center justify-between gap-3 px-3 py-2.5">
            <div className="min-w-0 flex-1">
              <div className="text-foreground text-sm font-medium">
                <MiddleTruncatedName fileName={item.file.name} />
              </div>
              <span className="text-muted-foreground text-xs">{formatBytes(item.file.size)}</span>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => onRemove(item.id)}
              aria-label={`Remove ${item.file.name}`}
              className="pointer-coarse:min-h-11 pointer-coarse:min-w-11"
            >
              <X className="size-4" aria-hidden="true" />
            </Button>
          </div>
        </li>
      ))}
    </ul>
  );
}
