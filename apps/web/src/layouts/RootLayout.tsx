import { Outlet } from 'react-router';

import { useServerHealth } from '@/features/conversion';
import { OfflineBanner } from './components/OfflineBanner';
import { SiteFooter } from './components/SiteFooter';
import { SiteHeader } from './components/SiteHeader';

export function RootLayout() {
  useServerHealth();

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main-content"
        className="bg-background text-foreground focus:ring-ring sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:px-3 focus:py-2 focus:ring-2"
      >
        Skip to main content
      </a>
      <SiteHeader />
      <OfflineBanner />
      <main id="main-content" className="flex-1">
        <Outlet />
      </main>
      <SiteFooter />
    </div>
  );
}
