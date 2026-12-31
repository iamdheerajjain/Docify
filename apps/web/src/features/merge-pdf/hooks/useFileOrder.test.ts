import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useFileOrder } from './useFileOrder';

describe('useFileOrder', () => {
  it('moves items up and down within bounds', () => {
    const onReorder = vi.fn();
    const { result } = renderHook(() => useFileOrder(['a', 'b', 'c'], onReorder));

    act(() => {
      result.current.moveUp(0);
    });
    expect(onReorder).not.toHaveBeenCalled();

    act(() => {
      result.current.moveDown(0);
    });
    expect(onReorder).toHaveBeenCalledWith(['b', 'a', 'c']);

    act(() => {
      result.current.moveUp(2);
    });
    expect(onReorder).toHaveBeenCalledWith(['a', 'c', 'b']);
  });
});
