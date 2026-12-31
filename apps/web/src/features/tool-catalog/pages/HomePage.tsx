import { SITE_DELETION_NOTE, SITE_NAME, SITE_TAGLINE } from '@/config/site';
import { ToolGroupList } from '../components/ToolGroupList';
import { useToolGroups } from '../hooks/useToolGroups';

export default function HomePage() {
  const groups = useToolGroups();

  return (
    <div className="xs:px-4 mx-auto w-full max-w-3xl px-3 py-8 md:px-6 xl:max-w-4xl">
      <title>{`${SITE_NAME} - ${SITE_TAGLINE}`}</title>
      <meta name="description" content={SITE_DELETION_NOTE} />

      <div className="mb-10 space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl lg:text-4xl">
          {SITE_TAGLINE}
        </h1>
        <p className="text-muted-foreground text-base leading-relaxed">{SITE_DELETION_NOTE}</p>
      </div>

      <ToolGroupList groups={groups} />
    </div>
  );
}
