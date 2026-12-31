import { Clock, Trash2 } from 'lucide-react';
import { useRef, useState } from 'react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button';
import { SITE_NAME, SITE_TAGLINE } from '@/config/site';
import { getToolRoute } from '@/constants/routes';
import { gsap, MOTION_DURATION, MOTION_EASE, prefersReducedMotion, useGSAP } from '@/lib/motion';
import { clearRecentHistory, readRecentHistory, type RecentJobEntry } from '@/lib/recentHistory';
import { ToolGroupList } from '../components/ToolGroupList';
import { useToolGroups } from '../hooks/useToolGroups';

export default function HomePage() {
  const groups = useToolGroups();
  const [recentJobs, setRecentJobs] = useState<readonly RecentJobEntry[]>(() =>
    readRecentHistory(),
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

      <div className="mb-8 max-w-2xl">
        <h1 ref={headingRef} className="text-4xl leading-[1.1] font-medium tracking-tight">
          {SITE_TAGLINE}
        </h1>
      </div>

      {recentJobs.length > 0 ? (
        <section
          aria-label="Recent jobs"
          data-gsap-recent=""
          className="border-border bg-card mb-8 space-y-3 rounded-xl border p-4"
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
                className="micro-press border-border bg-background hover:bg-muted hover:border-foreground/20 inline-flex max-w-full items-center gap-2 rounded-md border px-2.5 py-1 text-xs"
              >
                <span className="truncate font-medium">{job.fileName}</span>
                <span className="text-muted-foreground shrink-0">· {job.toolTitle}</span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <ToolGroupList groups={groups} />
    </div>
  );
}
