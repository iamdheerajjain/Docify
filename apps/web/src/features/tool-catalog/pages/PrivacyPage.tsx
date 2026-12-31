import { TOOL_DEFINITIONS } from '@repo/shared';
import { useRef } from 'react';

import { SITE_NAME } from '@/config/site';
import {
  canRunScrollTrigger,
  gsap,
  MOTION_DURATION,
  MOTION_EASE,
  prefersReducedMotion,
  useGSAP,
} from '@/lib/motion';

export default function PrivacyPage() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const browserTools = TOOL_DEFINITIONS.filter((tool) => tool.processedBy === 'browser');
  const adobeTools = TOOL_DEFINITIONS.filter((tool) => tool.processedBy === 'adobe');
  const serverTools = TOOL_DEFINITIONS.filter((tool) => tool.processedBy === 'server');

  useGSAP(
    () => {
      const reduced = prefersReducedMotion();
      const tl = gsap.timeline({
        defaults: { ease: MOTION_EASE.enter, duration: reduced ? MOTION_DURATION.reduced : 0.45 },
      });

      tl.from('[data-gsap-privacy-heading]', {
        opacity: 0,
        y: reduced ? 0 : 14,
        clearProps: 'transform,opacity',
      });

      const sections = gsap.utils.toArray<HTMLElement>('[data-gsap-privacy-section]');
      const firstSection = sections[0];
      if (canRunScrollTrigger() && firstSection) {
        gsap.from(sections, {
          opacity: 0,
          y: reduced ? 0 : 18,
          duration: reduced ? MOTION_DURATION.reduced : 0.5,
          stagger: reduced ? 0 : 0.09,
          ease: MOTION_EASE.enter,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: firstSection,
            start: 'top 92%',
            once: true,
          },
        });
      }
    },
    { scope: rootRef },
  );

  return (
    <div ref={rootRef} className="app-container page-y">
      <title>{`Privacy - ${SITE_NAME}`}</title>
      <meta name="description" content="How uploaded files are handled and deleted." />

      <h1
        data-gsap-privacy-heading=""
        className="mb-[clamp(1.5rem,3dvh,2.25rem)] text-3xl leading-[1.15] font-medium tracking-tight"
      >
        Privacy
      </h1>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-10">
        <section
          data-gsap-privacy-section=""
          aria-labelledby="server-tools"
          className="max-w-prose space-y-3"
        >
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

        <section
          data-gsap-privacy-section=""
          aria-labelledby="adobe-tools"
          className="max-w-prose space-y-3"
        >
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
          <section
            data-gsap-privacy-section=""
            aria-labelledby="browser-tools"
            className="max-w-prose space-y-3 md:col-span-2"
          >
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
