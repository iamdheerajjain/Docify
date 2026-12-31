import { Link } from 'react-router';

import { SITE_NAME } from '@/config/site';
import { ROUTES } from '@/constants/routes';
import { CommandPalette } from './CommandPalette';
import { DesktopNav } from './DesktopNav';
import { MobileNav } from './MobileNav';
import { ThemeToggle } from './ThemeToggle';

export function SiteHeader() {
  return (
    <header className="border-border bg-background/95 sticky top-0 z-30 border-b backdrop-blur-sm">
      <div className="app-container flex items-center justify-between gap-3 py-[clamp(0.625rem,1.2dvh,0.875rem)]">
        <Link
          to={ROUTES.home}
          className="text-foreground focus-visible:ring-ring flex shrink-0 items-center gap-2 rounded-md px-1 py-1 text-base font-semibold tracking-tight outline-none focus-visible:ring-2"
        >
          <img
            src="/favicon.svg"
            alt=""
            width={24}
            height={24}
            className="size-6 shrink-0"
            aria-hidden="true"
          />
          <span>{SITE_NAME}</span>
        </Link>

        <div className="flex items-center gap-1">
          <CommandPalette />
          <DesktopNav />
          <ThemeToggle />
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
