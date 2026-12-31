import { Link } from 'react-router';

import { Separator } from '@/components/ui/separator';
import { SITE_NAME } from '@/config/site';
import { ROUTES } from '@/constants/routes';

export function SiteFooter() {
  return (
    <footer className="mt-auto">
      <Separator />
      <div className="app-container flex h-[clamp(3.25rem,6dvh,4rem)] flex-wrap items-center justify-between gap-3 text-sm">
        <p className="text-muted-foreground">{SITE_NAME}</p>
        <Link
          to={ROUTES.privacy}
          className="text-foreground decoration-primary underline underline-offset-4"
        >
          Privacy
        </Link>
      </div>
    </footer>
  );
}
