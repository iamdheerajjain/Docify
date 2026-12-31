import { Clock, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button';
import { SITE_NAME, SITE_TAGLINE } from '@/config/site';
import { getToolRoute } from '@/constants/routes';
import { clearRecentHistory, readRecentHistory, type RecentJobEntry } from '@/lib/recentHistory';
import { ToolGroupList } from '../components/ToolGroupList';
import { useToolGroups } from '../hooks/useToolGroups';

export default function HomePage() {
  const groups = useToolGroups();
  const [recentJobs, setRecentJobs] = useState<readonly RecentJobEntry[]>(() =>
    readRecentHistory(),
  );

  return (
    <div className="app-container page-y">
      <title>{`${SITE_NAME} - ${SITE_TAGLINE}`}</title>

      <div className="mb-[clamp(1.75rem,4dvh,2.5rem)] max-w-2xl">
        <h1 className="text-4xl leading-[1.1] font-medium tracking-tight">{SITE_TAGLINE}</h1>
      </div>

      {recentJobs.length > 0 ? (
        <section
          aria-label="Recent jobs"
          className="border-border bg-card mb-8 space-y-3 rounded-xl border p-4"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Clock className="text-muted-foreground size-4" aria-hidden="true" />
              <span>Recent jobs (stored locally in your browser)</span>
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
                className="border-border bg-background hover:bg-muted inline-flex max-w-full items-center gap-2 rounded-md border px-2.5 py-1 text-xs transition"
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
