import { useEffect, useState } from 'react';

interface ObjectUrlEntry {
  readonly blob: Blob;
  readonly url: string;
}

export function useObjectUrl(blob: Blob | null): string | null {
  const [entry, setEntry] = useState<ObjectUrlEntry | null>(null);

  useEffect(() => {
    if (!blob) {
      return undefined;
    }

    const objectUrl = URL.createObjectURL(blob);
    let cancelled = false;

    queueMicrotask(() => {
      if (!cancelled) {
        setEntry({ blob, url: objectUrl });
      }
    });

    return () => {
      cancelled = true;
      URL.revokeObjectURL(objectUrl);
    };
  }, [blob]);

  return blob && entry?.blob === blob ? entry.url : null;
}
