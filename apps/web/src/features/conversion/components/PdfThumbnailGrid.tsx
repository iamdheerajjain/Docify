import { ArrowLeft, ArrowRight, Loader2, RotateCw, Trash2, Undo2 } from 'lucide-react';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import { fetchPdfPagePreview, inspectPdfFile } from '../api/pdfTools.api';

export interface PdfThumbnailGridProps {
  readonly file: File;
  readonly mode: 'organize' | 'rotate' | 'split';
  readonly previewRotation?: 0 | 90 | 180 | 270;
  readonly onSelectionChange: (ranges: string) => void;
}

interface PageTile {
  readonly pageNumber: number;
  readonly deleted: boolean;
  readonly selected: boolean;
}

const MAX_VISUAL_PAGES = 20;

export function PdfThumbnailGrid({
  file,
  mode,
  previewRotation = 0,
  onSelectionChange,
}: PdfThumbnailGridProps) {
  const [tiles, setTiles] = useState<PageTile[]>([]);
  const [thumbs, setThumbs] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(0);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const createdUrls: string[] = [];
    const timer = window.setTimeout(() => {
      void (async () => {
        setLoading(true);
        setError(null);
        try {
          const info = await inspectPdfFile(file);
          if (cancelled) return;

          const count = Math.min(info.pageCount, MAX_VISUAL_PAGES);
          setTotalPages(info.pageCount);
          const initialTiles: PageTile[] = Array.from({ length: count }, (_, idx) => ({
            pageNumber: idx + 1,
            deleted: false,
            selected: true,
          }));
          setTiles(initialTiles);
          setLoading(false);

          for (let page = 1; page <= count; page++) {
            if (cancelled) break;
            const blob = await fetchPdfPagePreview(file, page, 72);
            if (!blob || cancelled) continue;
            const url = URL.createObjectURL(blob);
            createdUrls.push(url);
            setThumbs((prev) => ({ ...prev, [page]: url }));
          }
        } catch (err) {
          if (!cancelled) {
            setError(err instanceof Error ? err.message : 'Could not load page previews.');
            setLoading(false);
          }
        }
      })();
    }, 0);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      for (const url of createdUrls) {
        URL.revokeObjectURL(url);
      }
    };
  }, [file]);

  const emit = (nextTiles: PageTile[]) => {
    if (mode === 'organize') {
      const kept = nextTiles.filter((t) => !t.deleted).map((t) => t.pageNumber);
      onSelectionChange(kept.join(','));
      return;
    }
    const chosen = nextTiles.filter((t) => t.selected).map((t) => t.pageNumber);
    if (mode === 'rotate' && chosen.length === nextTiles.length) {
      onSelectionChange('');
      return;
    }
    onSelectionChange(chosen.join(','));
  };

  const moveTile = (from: number, to: number) => {
    if (from === to || to < 0 || to >= tiles.length) return;
    const next = [...tiles];
    const [moved] = next.splice(from, 1);
    if (!moved) return;
    next.splice(to, 0, moved);
    setTiles(next);
    emit(next);
  };

  const toggleDelete = (pageNumber: number) => {
    const activeCount = tiles.filter((t) => !t.deleted).length;
    const target = tiles.find((t) => t.pageNumber === pageNumber);
    if (target && !target.deleted && activeCount <= 1) return;
    const next = tiles.map((t) =>
      t.pageNumber === pageNumber ? { ...t, deleted: !t.deleted } : t,
    );
    setTiles(next);
    emit(next);
  };

  const toggleSelect = (pageNumber: number) => {
    const next = tiles.map((t) =>
      t.pageNumber === pageNumber ? { ...t, selected: !t.selected } : t,
    );
    setTiles(next);
    emit(next);
  };

  if (loading) {
    return (
      <div className="text-muted-foreground flex items-center gap-2 rounded-2xl border p-4 text-sm">
        <Loader2 className="size-4 animate-spin" />
        Loading page thumbnails…
      </div>
    );
  }

  if (error || tiles.length === 0) {
    return null;
  }

  return (
    <div className="space-y-2 rounded-2xl border p-3">
      <div className="text-muted-foreground flex flex-wrap items-center justify-between gap-2 text-xs">
        <span>
          {mode === 'organize'
            ? 'Drag pages (or use arrows) to reorder, or click the trash icon to remove.'
            : mode === 'rotate'
              ? 'Click pages to select which ones to rotate.'
              : 'Click pages to toggle which ones to extract.'}
          {totalPages > MAX_VISUAL_PAGES
            ? ` Showing first ${MAX_VISUAL_PAGES} of ${totalPages} pages.`
            : ''}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {tiles.map((tile, index) => {
          const thumbUrl = thumbs[tile.pageNumber];
          const isDimmed = mode === 'organize' ? tile.deleted : !tile.selected;

          const tileClass = `group relative rounded-xl border p-2 transition ${
            isDimmed
              ? 'border-dashed opacity-45'
              : mode !== 'organize' && tile.selected
                ? 'border-foreground ring-1 ring-foreground'
                : 'border-border'
          }`;

          const thumbBody = (
            <div className="bg-muted flex aspect-[3/4] items-center justify-center overflow-hidden rounded-lg">
              {thumbUrl ? (
                <img
                  src={thumbUrl}
                  alt={`Page ${tile.pageNumber}`}
                  draggable={false}
                  style={
                    mode === 'rotate' && tile.selected && previewRotation
                      ? { transform: `rotate(${previewRotation}deg)` }
                      : undefined
                  }
                  className="max-h-full max-w-full object-contain transition-transform"
                />
              ) : (
                <Loader2 className="text-muted-foreground size-4 animate-spin" />
              )}
            </div>
          );

          if (mode === 'organize') {
            return (
              <div
                key={tile.pageNumber}
                draggable
                onDragStart={() => setDragIndex(index)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragIndex !== null) {
                    moveTile(dragIndex, index);
                    setDragIndex(null);
                  }
                }}
                className={`${tileClass} cursor-grab active:cursor-grabbing`}
              >
                {thumbBody}
                <div className="mt-2 flex items-center justify-between gap-1 text-xs">
                  <span className="font-medium">Page {tile.pageNumber}</span>
                  <div className="flex items-center gap-0.5">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="size-6 p-0"
                      aria-label={`Move page ${tile.pageNumber} left`}
                      disabled={index === 0}
                      onClick={() => moveTile(index, index - 1)}
                    >
                      <ArrowLeft className="size-3" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="size-6 p-0"
                      aria-label={`Move page ${tile.pageNumber} right`}
                      disabled={index === tiles.length - 1}
                      onClick={() => moveTile(index, index + 1)}
                    >
                      <ArrowRight className="size-3" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="size-6 p-0"
                      aria-label={
                        tile.deleted
                          ? `Restore page ${tile.pageNumber}`
                          : `Delete page ${tile.pageNumber}`
                      }
                      onClick={() => toggleDelete(tile.pageNumber)}
                    >
                      {tile.deleted ? <Undo2 className="size-3" /> : <Trash2 className="size-3" />}
                    </Button>
                  </div>
                </div>
              </div>
            );
          }

          return (
            <button
              key={tile.pageNumber}
              type="button"
              aria-pressed={tile.selected}
              onClick={() => toggleSelect(tile.pageNumber)}
              className={`${tileClass} cursor-pointer text-left`}
            >
              {thumbBody}
              <div className="mt-2 flex items-center justify-between gap-1 text-xs">
                <span className="font-medium">Page {tile.pageNumber}</span>
                {mode === 'rotate' && tile.selected ? (
                  <RotateCw className="text-muted-foreground size-3" />
                ) : null}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
