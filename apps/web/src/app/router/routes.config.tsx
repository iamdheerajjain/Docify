import { Skeleton } from '@/components/ui/skeleton';

export function RouteSkeleton() {
  return (
    <div className="xs:px-4 mx-auto w-full max-w-3xl space-y-6 px-3 py-8 md:px-6 xl:max-w-4xl">
      <div className="space-y-2">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-5 w-80 max-w-full" />
      </div>
      <div className="space-y-3">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
      </div>
    </div>
  );
}
