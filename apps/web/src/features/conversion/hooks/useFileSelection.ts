import type { ToolDefinition } from '@repo/shared';
import { useCallback, useEffect, useRef, useState } from 'react';

import type { SelectedFileItem } from '../types/conversion.types';
import { consumePendingPipelineFile } from '../utils/pipelineStore';
import { validateFiles } from '../utils/validateFiles';

function createFileId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export interface UseFileSelectionResult {
  readonly items: readonly SelectedFileItem[];
  readonly validationError: string | null;
  addFiles(incoming: readonly File[]): void;
  removeFile(id: string): void;
  clearFiles(): void;
  replaceItems(next: readonly SelectedFileItem[]): void;
  clearValidationError(): void;
}

export function useFileSelection(tool: ToolDefinition): UseFileSelectionResult {
  const [items, setItems] = useState<readonly SelectedFileItem[]>(() => {
    const pending = consumePendingPipelineFile(tool.slug);
    if (!pending) {
      return [];
    }
    const result = validateFiles([pending], 0, tool);
    if (result.accepted.length === 0) {
      return [];
    }
    return result.accepted.map((file) => ({ id: createFileId(), file }));
  });
  const [validationError, setValidationError] = useState<string | null>(null);
  const itemsLengthRef = useRef(items.length);

  useEffect(() => {
    itemsLengthRef.current = items.length;
  }, [items.length]);

  const addFiles = useCallback(
    (incoming: readonly File[]): void => {
      if (incoming.length === 0) {
        return;
      }

      const result = validateFiles(incoming, itemsLengthRef.current, tool);
      setValidationError(result.errorMessage);
      if (result.accepted.length === 0) {
        return;
      }
      const added: SelectedFileItem[] = result.accepted.map((file) => ({
        id: createFileId(),
        file,
      }));
      setItems((current) => [...current, ...added]);
    },
    [tool],
  );

  const removeFile = useCallback((id: string): void => {
    setItems((current) => current.filter((item) => item.id !== id));
    setValidationError(null);
  }, []);

  const clearFiles = useCallback((): void => {
    setItems([]);
    setValidationError(null);
  }, []);

  const replaceItems = useCallback((next: readonly SelectedFileItem[]): void => {
    setItems(next);
  }, []);

  const clearValidationError = useCallback((): void => {
    setValidationError(null);
  }, []);

  return {
    items,
    validationError,
    addFiles,
    removeFile,
    clearFiles,
    replaceItems,
    clearValidationError,
  };
}
