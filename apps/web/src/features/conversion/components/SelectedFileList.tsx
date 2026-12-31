import { X } from 'lucide-react';
import { useRef } from 'react';

import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { gsap, MOTION_DURATION, MOTION_EASE, prefersReducedMotion, useGSAP } from '@/lib/motion';
import type { SelectedFileItem } from '../types/conversion.types';
import { formatBytes } from '../utils/formatBytes';
import { MiddleTruncatedName } from './MiddleTruncatedName';

export interface SelectedFileListProps {
  readonly items: readonly SelectedFileItem[];
  readonly onRemove: (id: string) => void;
}

export function SelectedFileList({ items, onRemove }: SelectedFileListProps) {
  const listRef = useRef<HTMLUListElement | null>(null);

  useGSAP(
    () => {
      if (!listRef.current) return;
      const reduced = prefersReducedMotion();
      gsap.from('[data-gsap-file-row]', {
        opacity: 0,
        y: reduced ? 0 : 8,
        duration: reduced ? MOTION_DURATION.reduced : 0.28,
        stagger: reduced ? 0 : 0.04,
        ease: MOTION_EASE.enter,
        clearProps: 'transform,opacity',
      });
    },
    { scope: listRef, dependencies: [items.length] },
  );

  return (
    <ul ref={listRef} className="border-border divide-border rounded-2xl border">
      {items.map((item, index) => (
        <li key={item.id} data-gsap-file-row="">
          {index > 0 ? <Separator /> : null}
          <div className="hover:bg-muted/40 flex items-center justify-between gap-3 px-3 py-2.5 transition-colors duration-150">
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
              className="hover:text-destructive hover:bg-destructive/10 pointer-coarse:min-h-11 pointer-coarse:min-w-11"
            >
              <X
                className="size-4 transition-transform duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/button:rotate-90"
                aria-hidden="true"
              />
            </Button>
          </div>
        </li>
      ))}
    </ul>
  );
}
