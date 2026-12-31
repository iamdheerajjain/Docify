import { useRef } from 'react';

import { Separator } from '@/components/ui/separator';
import {
  canRunScrollTrigger,
  gsap,
  MOTION_DURATION,
  MOTION_EASE,
  prefersReducedMotion,
  ScrollTrigger,
  useGSAP,
} from '@/lib/motion';
import type { ToolGroupSection } from '../types/catalog.types';
import { ToolRow } from './ToolRow';

export interface ToolGroupListProps {
  readonly groups: readonly ToolGroupSection[];
}

export function ToolGroupList({ groups }: ToolGroupListProps) {
  const listRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const container = listRef.current;
      if (!container || !canRunScrollTrigger()) return;
      const reduced = prefersReducedMotion();

      const sections = gsap.utils.toArray<HTMLElement>('[data-gsap-group]', container);
      for (const section of sections) {
        const heading = section.querySelector<HTMLElement>('[data-gsap-group-heading]');
        const line = section.querySelector<HTMLElement>('[data-gsap-group-line]');

        if (heading) {
          gsap.from(heading, {
            autoAlpha: 0,
            y: reduced ? 0 : 10,
            duration: reduced ? MOTION_DURATION.reduced : 0.4,
            ease: MOTION_EASE.enter,
            clearProps: 'transform,opacity,visibility',
            scrollTrigger: {
              trigger: section,
              start: 'top 90%',
              once: true,
            },
          });
        }

        if (line && !reduced) {
          gsap.from(line, {
            scaleX: 0,
            transformOrigin: 'left center',
            duration: 0.55,
            ease: MOTION_EASE.enter,
            clearProps: 'transform',
            scrollTrigger: {
              trigger: section,
              start: 'top 90%',
              once: true,
            },
          });
        }
      }

      const cards = gsap.utils.toArray<HTMLElement>('[data-gsap-tool-card]', container);
      if (cards.length > 0) {
        gsap.set(cards, { autoAlpha: 0, y: reduced ? 0 : 18 });
        ScrollTrigger.batch(cards, {
          start: 'top 92%',
          once: true,
          onEnter: (batch) => {
            gsap.to(batch, {
              autoAlpha: 1,
              y: 0,
              duration: reduced ? MOTION_DURATION.reduced : 0.45,
              stagger: reduced ? 0 : { amount: 0.18, from: 'start' },
              ease: MOTION_EASE.enter,
              overwrite: true,
              clearProps: 'transform,opacity,visibility',
            });
          },
        });
      }
    },
    { scope: listRef, dependencies: [groups.length] },
  );

  return (
    <div ref={listRef} className="space-y-10">
      {groups.map((section) => (
        <section key={section.group} data-gsap-group="" aria-labelledby={`group-${section.group}`}>
          <h2
            id={`group-${section.group}`}
            data-gsap-group-heading=""
            className="text-lg font-medium tracking-tight"
          >
            {section.label}
          </h2>
          <Separator data-gsap-group-line="" className="mt-3 mb-4" />
          <div className="tool-grid">
            {section.tools.map((tool) => (
              <ToolRow key={tool.slug} tool={tool} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
