import { Link } from 'react-router';

import { Button, buttonVariants } from '@/components/ui/button';
import { ROUTES } from '@/constants/routes';

export interface RouteErrorFallbackProps {
  readonly resetErrorBoundary?: () => void;
}

export function RouteErrorFallback({ resetErrorBoundary }: RouteErrorFallbackProps) {
  return (
    <div className="prose-container py-[clamp(3rem,10dvh,6rem)]">
      <h1 className="text-3xl font-semibold tracking-tight">Something went wrong</h1>
      <p className="text-muted-foreground mt-3 text-base leading-relaxed">
        The page ran into an unexpected error. Try reloading or return to the tool list.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        {resetErrorBoundary ? (
          <Button type="button" onClick={resetErrorBoundary}>
            Try again
          </Button>
        ) : null}
        <Link to={ROUTES.home} className={buttonVariants({ variant: 'outline' })}>
          Back to tools
        </Link>
      </div>
    </div>
  );
}
