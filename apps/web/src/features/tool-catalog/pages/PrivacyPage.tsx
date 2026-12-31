import { TOOL_DEFINITIONS } from '@repo/shared';
import { Link } from 'react-router';

import { Separator } from '@/components/ui/separator';
import { SITE_NAME } from '@/config/site';
import { ROUTES } from '@/constants/routes';

export default function PrivacyPage() {
  const adobeTools = TOOL_DEFINITIONS.filter((tool) => tool.processedBy === 'adobe');
  const serverTools = TOOL_DEFINITIONS.filter((tool) => tool.processedBy === 'server');

  return (
    <div className="xs:px-4 mx-auto w-full max-w-xl px-3 py-8 md:px-6 lg:max-w-2xl">
      <title>{`Privacy - ${SITE_NAME}`}</title>
      <meta name="description" content="How uploaded files are handled and deleted." />

      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl lg:text-4xl">Privacy</h1>
      <p className="text-muted-foreground mt-3 text-base leading-relaxed">
        There are no accounts, no login, no database, and no conversion history. Files are used only
        to complete the conversion you request and are deleted when the response is sent.
      </p>

      <Separator className="my-8" />

      <section aria-labelledby="server-tools" className="space-y-3">
        <h2 id="server-tools" className="text-lg font-semibold sm:text-xl">
          Processed on our server
        </h2>
        <p className="text-base leading-relaxed">
          These tools run directly on our server using local conversion tools. Files are stored in a
          temporary folder for the duration of the request and removed immediately afterward:
        </p>
        <ul className="text-muted-foreground list-disc space-y-1 pl-5 text-sm leading-relaxed">
          {serverTools.map((tool) => (
            <li key={tool.slug}>{tool.title}</li>
          ))}
        </ul>
      </section>

      <Separator className="my-8" />

      <section aria-labelledby="adobe-tools" className="space-y-3">
        <h2 id="adobe-tools" className="text-lg font-semibold sm:text-xl">
          Processed by Adobe PDF Services
        </h2>
        <p className="text-base leading-relaxed">
          These tools send your file to Adobe PDF Services for conversion. Our server deletes its
          temporary copy after returning the result. Adobe retains or deletes copies according to
          its own service policy unless removed earlier through the API:
        </p>
        <ul className="text-muted-foreground list-disc space-y-1 pl-5 text-sm leading-relaxed">
          {adobeTools.map((tool) => (
            <li key={tool.slug}>{tool.title}</li>
          ))}
        </ul>
      </section>

      <Separator className="my-8" />

      <p className="text-muted-foreground text-sm leading-relaxed">
        Nothing is stored in an account or shared with advertisers.{' '}
        <Link
          to={ROUTES.home}
          className="text-foreground decoration-primary underline underline-offset-4"
        >
          Back to tools
        </Link>
        .
      </p>
    </div>
  );
}
