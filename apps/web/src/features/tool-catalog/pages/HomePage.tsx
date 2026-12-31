import { SITE_NAME, SITE_TAGLINE } from '@/config/site';
import { ToolGroupList } from '../components/ToolGroupList';
import { useToolGroups } from '../hooks/useToolGroups';

export default function HomePage() {
  const groups = useToolGroups();

  return (
    <div className="app-container page-y">
      <title>{`${SITE_NAME} - ${SITE_TAGLINE}`}</title>

      <div className="mb-[clamp(1.75rem,4dvh,3rem)] max-w-3xl space-y-3">
        <h1 className="text-4xl leading-[1.12] font-semibold tracking-tight">{SITE_TAGLINE}</h1>
      </div>

      <ToolGroupList groups={groups} />
    </div>
  );
}
