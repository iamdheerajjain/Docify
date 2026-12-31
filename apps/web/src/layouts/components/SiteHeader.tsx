import { Link } from 'react-router';

import { SITE_NAME } from '@/config/site';
import { ROUTES } from '@/constants/routes';
import { DesktopNav } from './DesktopNav';
import { MobileNav } from './MobileNav';
import { ThemeToggle } from './ThemeToggle';

export function SiteHeader() {
  return (
    <header className="border-border border-b">
      <div className="xs:px-4 mx-auto flex w-full max-w-3xl items-center justify-between gap-2 px-3 py-3 md:px-6 xl:max-w-4xl">
        <Link
          to={ROUTES.home}
          className="text-foreground focus-visible:ring-ring shrink-0 rounded-md px-1 py-1 text-base font-semibold tracking-tight outline-none focus-visible:ring-2"
        >
          {SITE_NAME}
        </Link>

        <div className="flex items-center gap-1">
          <DesktopNav />
          <ThemeToggle />
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
