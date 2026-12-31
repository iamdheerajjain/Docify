import { TOOL_DEFINITIONS } from '@repo/shared';

import { SITE_NAME } from '@/config/site';

export default function PrivacyPage() {
  const browserTools = TOOL_DEFINITIONS.filter((tool) => tool.processedBy === 'browser');
  const adobeTools = TOOL_DEFINITIONS.filter((tool) => tool.processedBy === 'adobe');
  const serverTools = TOOL_DEFINITIONS.filter((tool) => tool.processedBy === 'server');

  return (
    <div className="app-container page-y">
      <title>{`Privacy - ${SITE_NAME}`}</title>
      <meta name="description" content="How uploaded files are handled and deleted." />

      <h1 className="mb-[clamp(1.5rem,3dvh,2.25rem)] text-3xl leading-[1.15] font-medium tracking-tight">
        Privacy
      </h1>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-10">
        <section aria-labelledby="server-tools" className="max-w-prose space-y-3">
          <h2 id="server-tools" className="text-xl font-medium">
            Processed on our server
          </h2>
          <p className="text-base leading-relaxed">
            These tools run directly on our server using local conversion tools. Files are stored in
            a temporary folder for the duration of the request and removed immediately afterward:
          </p>
          <ul className="text-muted-foreground list-disc space-y-1 pl-5 text-sm leading-relaxed sm:columns-2 sm:gap-x-8">
            {serverTools.map((tool) => (
              <li key={tool.slug} className="break-inside-avoid">
                {tool.title}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="adobe-tools" className="max-w-prose space-y-3">
          <h2 id="adobe-tools" className="text-xl font-medium">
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

        {browserTools.length > 0 ? (
          <section aria-labelledby="browser-tools" className="max-w-prose space-y-3 md:col-span-2">
            <h2 id="browser-tools" className="text-xl font-medium">
              Processed in your browser
            </h2>
            <p className="text-base leading-relaxed">
              These tools run completely locally in your browser. Your files are never uploaded to
              our server or any third party:
            </p>
            <ul className="text-muted-foreground list-disc space-y-1 pl-5 text-sm leading-relaxed sm:columns-2 sm:gap-x-8">
              {browserTools.map((tool) => (
                <li key={tool.slug} className="break-inside-avoid">
                  {tool.title}
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </div>
  );
}
