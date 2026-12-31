import { ArrowDown, ArrowUp, X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { formatBytes, MiddleTruncatedName, type SelectedFileItem } from '@/features/conversion';

export interface MergeOrderListProps {
  readonly items: readonly SelectedFileItem[];
  readonly onMoveUp: (index: number) => void;
  readonly onMoveDown: (index: number) => void;
  readonly onRemove: (id: string) => void;
}

export function MergeOrderList({ items, onMoveUp, onMoveDown, onRemove }: MergeOrderListProps) {
  return (
    <ul className="border-border rounded-lg border" aria-label="Selected PDF files in merge order">
      {items.map((item, index) => (
        <li key={item.id}>
          {index > 0 ? <Separator /> : null}
          <div className="flex items-center justify-between gap-2 px-3 py-2.5">
            <div className="min-w-0 flex-1">
              <div className="text-foreground text-sm font-medium">
                <MiddleTruncatedName fileName={item.file.name} />
              </div>
              <span className="text-muted-foreground text-xs">{formatBytes(item.file.size)}</span>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                disabled={index === 0}
                onClick={() => onMoveUp(index)}
                aria-label={`Move ${item.file.name} up`}
                className="pointer-coarse:min-h-11 pointer-coarse:min-w-11"
              >
                <ArrowUp className="size-4" aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                disabled={index === items.length - 1}
                onClick={() => onMoveDown(index)}
                aria-label={`Move ${item.file.name} down`}
                className="pointer-coarse:min-h-11 pointer-coarse:min-w-11"
              >
                <ArrowDown className="size-4" aria-hidden="true" />
              </Button>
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
          </div>
        </li>
      ))}
    </ul>
  );
}
