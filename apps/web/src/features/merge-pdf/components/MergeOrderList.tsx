import { ArrowDown, ArrowUp, X } from 'lucide-react';
import { useLayoutEffect, useRef } from 'react';

import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { formatBytes, MiddleTruncatedName, type SelectedFileItem } from '@/features/conversion';
import { Flip, MOTION_EASE, prefersReducedMotion } from '@/lib/motion';

export interface MergeOrderListProps {
  readonly items: readonly SelectedFileItem[];
  readonly onMoveUp: (index: number) => void;
  readonly onMoveDown: (index: number) => void;
  readonly onRemove: (id: string) => void;
}

export function MergeOrderList({ items, onMoveUp, onMoveDown, onRemove }: MergeOrderListProps) {
  const listRef = useRef<HTMLUListElement | null>(null);
  const flipStateRef = useRef<ReturnType<typeof Flip.getState> | null>(null);
  const orderKey = items.map((item) => item.id).join('|');

  useLayoutEffect(() => {
    const state = flipStateRef.current;
    if (!state || prefersReducedMotion()) {
      flipStateRef.current = null;
      return;
    }
    flipStateRef.current = null;
    Flip.from(state, {
      duration: 0.28,
      ease: MOTION_EASE.move,
      targets: listRef.current?.querySelectorAll('[data-flip-id]') ?? [],
      clearProps: 'transform',
    });
  }, [orderKey]);

  const captureFlip = () => {
    if (!listRef.current || prefersReducedMotion()) return;
    flipStateRef.current = Flip.getState(listRef.current.querySelectorAll('[data-flip-id]'));
  };

  return (
    <ul
      ref={listRef}
      className="border-border rounded-2xl border"
      aria-label="Selected PDF files in merge order"
    >
      {items.map((item, index) => (
        <li key={item.id} data-flip-id={item.id}>
          {index > 0 ? <Separator /> : null}
          <div className="hover:bg-muted/40 flex items-center justify-between gap-2 px-3 py-2.5 transition-colors duration-150">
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
                onClick={() => {
                  captureFlip();
                  onMoveUp(index);
                }}
                aria-label={`Move ${item.file.name} up`}
                className="pointer-coarse:min-h-11 pointer-coarse:min-w-11"
              >
                <ArrowUp
                  className="size-4 transition-transform duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/button:-translate-y-0.5"
                  aria-hidden="true"
                />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                disabled={index === items.length - 1}
                onClick={() => {
                  captureFlip();
                  onMoveDown(index);
                }}
                aria-label={`Move ${item.file.name} down`}
                className="pointer-coarse:min-h-11 pointer-coarse:min-w-11"
              >
                <ArrowDown
                  className="size-4 transition-transform duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/button:translate-y-0.5"
                  aria-hidden="true"
                />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => {
                  captureFlip();
                  onRemove(item.id);
                }}
                aria-label={`Remove ${item.file.name}`}
                className="hover:text-destructive hover:bg-destructive/10 pointer-coarse:min-h-11 pointer-coarse:min-w-11"
              >
                <X
                  className="size-4 transition-transform duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/button:rotate-90"
                  aria-hidden="true"
                />
              </Button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
