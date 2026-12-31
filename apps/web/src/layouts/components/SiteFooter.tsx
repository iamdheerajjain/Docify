import { Link } from 'react-router';

import { Separator } from '@/components/ui/separator';
import { SITE_NAME } from '@/config/site';
import { ROUTES } from '@/constants/routes';

export function SiteFooter() {
  return (
    <footer className="mt-auto">
      <Separator />
      <div className="xs:px-4 mx-auto flex w-full max-w-3xl flex-wrap items-center justify-between gap-3 px-3 py-6 text-sm md:px-6 xl:max-w-4xl">
        <p className="text-muted-foreground">{SITE_NAME}. Files are deleted after conversion.</p>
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
