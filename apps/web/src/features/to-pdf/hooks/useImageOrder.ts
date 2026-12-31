import { useCallback } from 'react';

import { moveItem } from '../utils/moveItem';

export interface UseImageOrderResult {
  moveUp(index: number): void;
  moveDown(index: number): void;
}

export function useImageOrder<T>(
  items: readonly T[],
  onReorder: (next: readonly T[]) => void,
): UseImageOrderResult {
  const moveUp = useCallback(
    (index: number): void => {
      if (index <= 0) {
        return;
      }
      onReorder(moveItem(items, index, index - 1));
    },
    [items, onReorder],
  );

  const moveDown = useCallback(
    (index: number): void => {
      if (index >= items.length - 1) {
        return;
      }
      onReorder(moveItem(items, index, index + 1));
    },
    [items, onReorder],
  );

  return { moveUp, moveDown };
}
