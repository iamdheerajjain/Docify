import { Link } from 'react-router';

import { buttonVariants } from '@/components/ui/button';
import { SITE_NAME } from '@/config/site';
import { ROUTES } from '@/constants/routes';

export default function NotFoundPage() {
  return (
    <div className="xs:px-4 mx-auto w-full max-w-xl px-3 py-16 md:px-6 lg:max-w-2xl">
      <title>{`Page not found - ${SITE_NAME}`}</title>
      <meta name="description" content="The page you requested could not be found." />

      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl lg:text-4xl">
        Page not found
      </h1>
      <p className="text-muted-foreground mt-3 text-base leading-relaxed">
        The link may be outdated or the tool may not exist.
      </p>
      <div className="mt-6">
        <Link to={ROUTES.home} className={buttonVariants({ variant: 'outline' })}>
          Back to all tools
        </Link>
      </div>
    </div>
  );
}
