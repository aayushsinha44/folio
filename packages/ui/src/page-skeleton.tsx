import { Card } from "./card";
import { Skeleton } from "./skeleton";

const ROWS = [1, 2, 3, 4];

/** Stands in for a list or a form until its data arrives. */
export function ContentSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="space-y-4">
      <div className="flex items-center justify-between">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-10 w-28" />
      </div>
      <Card>
        <div className="space-y-6">
          {ROWS.map((row) => (
            <div key={row} className="flex items-center gap-4">
              <Skeleton className="size-9 shrink-0 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-3 w-1/3" />
              </div>
              <Skeleton className="h-4 w-16" />
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

/** Stands in for a whole page. */
export function PageSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-8 w-48" />
      <ContentSkeleton />
    </div>
  );
}
