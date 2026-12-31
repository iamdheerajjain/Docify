import { WifiOff } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { gsap, MOTION_DURATION, MOTION_EASE, prefersReducedMotion, useGSAP } from '@/lib/motion';

export function OfflineBanner() {
  const bannerRef = useRef<HTMLDivElement | null>(null);
  const [online, setOnline] = useState(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine,
  );

  useEffect(() => {
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useGSAP(
    () => {
      if (online || !bannerRef.current) return;
      const reduced = prefersReducedMotion();
      gsap.from(bannerRef.current, {
        opacity: 0,
        y: reduced ? 0 : -10,
        duration: reduced ? MOTION_DURATION.reduced : 0.28,
        ease: MOTION_EASE.enter,
        clearProps: 'transform,opacity',
      });
    },
    { dependencies: [online] },
  );

  if (online) {
    return null;
  }

  return (
    <div
      ref={bannerRef}
      role="status"
      className="border-border bg-muted flex items-center justify-center gap-2 border-b px-4 py-2 text-xs font-medium"
    >
      <WifiOff className="size-3.5" aria-hidden="true" />
      <span>
        You are offline. Browser-only tools still work; server conversions will retry once
        reconnected.
      </span>
    </div>
  );
}
