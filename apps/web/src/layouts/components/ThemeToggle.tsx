import { Moon, Sun } from 'lucide-react';
import { useRef } from 'react';

import { Button } from '@/components/ui/button';
import { useTheme } from '@/hooks/useTheme';
import { gsap, MOTION_EASE, prefersReducedMotion, useGSAP } from '@/lib/motion';

export function ThemeToggle() {
  const { resolvedTheme, toggleTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  const iconWrapRef = useRef<HTMLSpanElement | null>(null);
  const mountedRef = useRef(false);

  useGSAP(
    () => {
      if (!mountedRef.current) {
        mountedRef.current = true;
        return;
      }
      if (!iconWrapRef.current || prefersReducedMotion()) return;
      gsap.fromTo(
        iconWrapRef.current,
        { opacity: 0.35 },
        {
          opacity: 1,
          duration: 0.18,
          ease: MOTION_EASE.enter,
          clearProps: 'opacity',
        },
      );
    },
    { dependencies: [isDark] },
  );

  return (
    <Button
      type="button"
      variant="default"
      size="icon-sm"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      className="pointer-coarse:min-h-11 pointer-coarse:min-w-11"
    >
      <span ref={iconWrapRef} className="inline-flex items-center justify-center">
        {isDark ? (
          <Sun className="size-4" aria-hidden="true" />
        ) : (
          <Moon className="size-4" aria-hidden="true" />
        )}
      </span>
    </Button>
  );
}
