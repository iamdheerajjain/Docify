import { TOOL_DEFINITIONS, type ToolDefinition } from '@repo/shared';
import { Search } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getToolRoute } from '@/constants/routes';
import { ToolIcon, useToolGroups } from '@/features/tool-catalog';

function matchesQuery(tool: ToolDefinition, groupLabel: string, rawQuery: string): boolean {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return true;
  const hay =
    `${tool.title} ${tool.description} ${tool.slug} ${groupLabel} ${tool.acceptedExtensions.join(' ')}`.toLowerCase();
  return q.split(/\s+/).every((token) => hay.includes(token));
}

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const navigate = useNavigate();
  const allGroups = useToolGroups();

  const { groupedResults, flatFiltered } = useMemo(() => {
    const groups: {
      group: string;
      label: string;
      items: { tool: ToolDefinition; flatIndex: number }[];
    }[] = [];
    const flat: ToolDefinition[] = [];

    for (const section of allGroups) {
      const matching = section.tools.filter((tool) => matchesQuery(tool, section.label, query));
      if (matching.length === 0) continue;
      groups.push({
        group: section.group,
        label: section.label,
        items: matching.map((tool) => {
          const flatIndex = flat.length;
          flat.push(tool);
          return { tool, flatIndex };
        }),
      });
    }

    return { groupedResults: groups, flatFiltered: flat };
  }, [allGroups, query]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((prev) => !prev);
      } else if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 0);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      itemRefs.current[activeIndex]?.scrollIntoView({ block: 'nearest' });
    }
  }, [activeIndex, open]);

  const handleClose = () => {
    setOpen(false);
    setQuery('');
    setActiveIndex(0);
  };

  const handleSelect = (tool: ToolDefinition) => {
    handleClose();
    void navigate(getToolRoute(tool.slug));
  };

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => Math.min(Math.max(0, flatFiltered.length - 1), prev + 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) => Math.max(0, prev - 1));
    } else if (event.key === 'Enter' && flatFiltered[activeIndex]) {
      event.preventDefault();
      handleSelect(flatFiltered[activeIndex]);
    }
  };

  const dialog = open
    ? createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
        >
          <button
            type="button"
            aria-label="Close command palette backdrop"
            onClick={handleClose}
            className="fixed inset-0 cursor-default"
          />
          <div className="border-border bg-background relative z-10 flex max-h-[min(36rem,82dvh)] w-[min(94vw,38rem)] flex-col overflow-hidden rounded-xl border shadow-2xl">
            <div className="border-border flex items-center gap-2 border-b px-3 py-2.5">
              <Search className="text-muted-foreground size-4 shrink-0" aria-hidden="true" />
              <Input
                ref={inputRef}
                type="text"
                placeholder={`Search ${TOOL_DEFINITIONS.length} tools (e.g. merge, compress, heic, qr)…`}
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={handleInputKeyDown}
                className="border-0 bg-transparent shadow-none focus-visible:ring-0 dark:bg-transparent"
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleClose}
                className="text-muted-foreground h-7 shrink-0 px-2 font-mono text-xs"
              >
                Esc
              </Button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-1.5">
              {flatFiltered.length === 0 ? (
                <p className="text-muted-foreground px-3 py-8 text-center text-sm">
                  No matching tools found for &ldquo;{query}&rdquo;.
                </p>
              ) : (
                <div className="space-y-2 py-0.5">
                  {groupedResults.map((section) => (
                    <div key={section.group}>
                      <div className="text-muted-foreground px-3 py-1 text-[11px] font-medium tracking-wider uppercase">
                        {section.label}
                      </div>
                      <div className="space-y-0.5">
                        {section.items.map(({ tool, flatIndex }) => (
                          <button
                            key={tool.slug}
                            ref={(el) => {
                              itemRefs.current[flatIndex] = el;
                            }}
                            type="button"
                            onClick={() => handleSelect(tool)}
                            onMouseEnter={() => setActiveIndex(flatIndex)}
                            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition ${
                              flatIndex === activeIndex
                                ? 'bg-muted text-foreground'
                                : 'text-foreground/90 hover:bg-muted/60'
                            }`}
                          >
                            <div className="bg-background border-border/60 text-muted-foreground flex size-8 shrink-0 items-center justify-center rounded-md border">
                              <ToolIcon slug={tool.slug} className="size-4" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="truncate font-medium">{tool.title}</div>
                              <div className="text-muted-foreground truncate text-xs">
                                {tool.description}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="border-border bg-muted/30 text-muted-foreground flex items-center justify-between border-t px-3 py-1.5 text-[11px]">
              <span>
                <kbd className="bg-background border-border rounded border px-1 py-0.5 font-mono text-[10px]">
                  ↑↓
                </kbd>{' '}
                Navigate{' '}
                <kbd className="bg-background border-border ml-1.5 rounded border px-1 py-0.5 font-mono text-[10px]">
                  ↵
                </kbd>{' '}
                Open
              </span>
              <span>
                {flatFiltered.length} {flatFiltered.length === 1 ? 'tool' : 'tools'}
              </span>
            </div>
          </div>
        </div>,
        document.body,
      )
    : null;

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        aria-label="Open command palette"
        className="text-muted-foreground hidden gap-2 sm:inline-flex"
      >
        <Search className="size-3.5" aria-hidden="true" />
        <span className="text-xs">Search</span>
        <kbd className="bg-muted rounded px-1.5 py-0.5 font-mono text-[10px]">Ctrl K</kbd>
      </Button>

      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => setOpen(true)}
        aria-label="Search tools"
        className="sm:hidden"
      >
        <Search className="size-4" aria-hidden="true" />
      </Button>

      {dialog}
    </>
  );
}
