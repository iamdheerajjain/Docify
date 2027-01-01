import type { ToolGroup } from '@repo/shared';
import { Clock, Trash2 } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';

import { Button } from '@/components/ui/button';
import { SITE_NAME, SITE_TAGLINE } from '@/config/site';
import { getToolRoute } from '@/constants/routes';
import { gsap, MOTION_DURATION, MOTION_EASE, prefersReducedMotion, useGSAP } from '@/lib/motion';
import { clearRecentHistory, readRecentHistory, type RecentJobEntry } from '@/lib/recentHistory';
import { ToolRow } from '../components/ToolRow';
import { useToolGroups } from '../hooks/useToolGroups';

export default function HomePage() {
  const groups = useToolGroups();
  const [searchParams, setSearchParams] = useSearchParams();
  const rawCategory = searchParams.get('category');
  const activeGroup: 'all' | ToolGroup =
    groups.find((section) => section.group === rawCategory)?.group ?? 'all';
  const setActiveGroup = (group: 'all' | ToolGroup) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (group === 'all') {
          next.delete('category');
        } else {
          next.set('category', group);
        }
        return next;
      },
      { replace: true },
    );
  };
  const [recentJobs, setRecentJobs] = useState<readonly RecentJobEntry[]>(() =>
    readRecentHistory(),
  );
  const visibleTools = useMemo(
    () =>
      activeGroup === 'all'
        ? groups.flatMap((section) => section.tools)
        : (groups.find((section) => section.group === activeGroup)?.tools ?? []),
    [activeGroup, groups],
  );
  const rootRef = useRef<HTMLDivElement | null>(null);
  const headingRef = useRef<HTMLHeadingElement | null>(null);

  useGSAP(
    () => {
      const reduced = prefersReducedMotion();
      const headingEl = headingRef.current;
      if (headingEl) {
        gsap.from(headingEl, {
          opacity: 0,
          y: reduced ? 0 : 10,
          duration: reduced ? MOTION_DURATION.reduced : 0.36,
          ease: MOTION_EASE.enter,
          clearProps: 'transform,opacity',
        });
      }

      const recentEl = rootRef.current?.querySelector('[data-gsap-recent]');
      if (recentEl) {
        gsap.from(recentEl, {
          opacity: 0,
          y: reduced ? 0 : 8,
          duration: reduced ? MOTION_DURATION.reduced : 0.32,
          delay: reduced ? 0 : 0.08,
          ease: MOTION_EASE.enter,
          clearProps: 'transform,opacity',
        });
      }
    },
    { scope: rootRef },
  );

  return (
    <div ref={rootRef} className="app-container page-y">
      <title>{`${SITE_NAME} - ${SITE_TAGLINE}`}</title>

      <div className="mx-auto mb-7 max-w-2xl text-center">
        <h1 ref={headingRef} className="text-4xl leading-[1.1] font-medium tracking-tight">
          {SITE_TAGLINE}
        </h1>
      </div>

      <div
        role="group"
        aria-label="Filter tools by category"
        className="-mx-3 mb-8 flex [scrollbar-width:none] flex-nowrap items-center justify-start gap-2 overflow-x-auto px-3 pb-1 sm:mx-0 sm:mb-10 sm:flex-wrap sm:justify-center sm:gap-3 sm:overflow-visible sm:px-0 sm:pb-0 [&::-webkit-scrollbar]:hidden"
      >
        <button
          type="button"
          aria-pressed={activeGroup === 'all'}
          onClick={() => setActiveGroup('all')}
          className={`micro-press focus-visible:ring-ring inline-flex h-10 shrink-0 items-center rounded-full border px-5 text-sm font-medium whitespace-nowrap outline-none focus-visible:ring-2 ${
            activeGroup === 'all'
              ? 'border-foreground bg-foreground text-background'
              : 'border-border bg-card text-foreground/80 hover:bg-muted hover:text-foreground'
          }`}
        >
          All
        </button>
        {groups.map((section) => {
          const isActive = activeGroup === section.group;
          return (
            <button
              key={section.group}
              type="button"
              aria-pressed={isActive}
              onClick={() => setActiveGroup(section.group)}
              className={`micro-press focus-visible:ring-ring inline-flex h-10 shrink-0 items-center rounded-full border px-5 text-sm font-medium whitespace-nowrap outline-none focus-visible:ring-2 ${
                isActive
                  ? 'border-foreground bg-foreground text-background'
                  : 'border-border bg-card text-foreground/80 hover:bg-muted hover:text-foreground'
              }`}
            >
              {section.shortLabel}
            </button>
          );
        })}
      </div>

      {recentJobs.length > 0 ? (
        <section
          aria-label="Recent jobs"
          data-gsap-recent=""
          className="border-border bg-card mb-8 space-y-3 rounded-3xl border p-4"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm">
              <Clock className="text-muted-foreground size-4" aria-hidden="true" />
              <span className="font-medium">Recent jobs</span>
              <span className="text-muted-foreground text-xs">Stored locally</span>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                clearRecentHistory();
                setRecentJobs([]);
              }}
              className="gap-1.5 text-xs"
            >
              <Trash2 className="size-3.5" aria-hidden="true" />
              Clear
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {recentJobs.slice(0, 6).map((job) => (
              <Link
                key={job.id}
                to={getToolRoute(job.toolSlug)}
                viewTransition
                className="micro-press border-border bg-background hover:bg-muted hover:border-foreground/20 inline-flex max-w-full items-center gap-2 rounded-full border px-3 py-1 text-xs"
              >
                <span className="truncate font-medium">{job.fileName}</span>
                <span className="text-muted-foreground shrink-0">· {job.toolTitle}</span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <div key={activeGroup} className="tool-grid">
        {visibleTools.map((tool) => (
          <ToolRow key={tool.slug} tool={tool} />
        ))}
      </div>
    </div>
  );
}
