import { WifiOff } from 'lucide-react';
import { useEffect, useState } from 'react';

export function OfflineBanner() {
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

  if (online) {
    return null;
  }

  return (
    <div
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
