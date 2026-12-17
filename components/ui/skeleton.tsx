import { cn } from "@/lib/cn";

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-xl bg-surface-2", className)} />;
}

function Loading({ children }: { children: React.ReactNode }) {
  return (
    <div role="status" aria-label="Loading">
      {children}
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <Loading>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-3">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-5 w-72 max-w-full" />
        </div>
        <Skeleton className="h-13 w-full sm:w-56" />
      </div>
      <div className="mb-6 space-y-6">
        <Skeleton className="h-56 rounded-2xl xl:h-28" />
        <Skeleton className="h-[27rem] rounded-2xl" />
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <Skeleton className="h-96 rounded-2xl lg:col-span-2" />
        <Skeleton className="h-72 rounded-2xl" />
      </div>
    </Loading>
  );
}

export function ListSkeleton({ rows = 7 }: { rows?: number }) {
  return (
    <Loading>
      <div className="space-y-3">
        {Array.from({ length: rows }, (_, i) => (
          <Skeleton key={i} className="h-16" />
        ))}
      </div>
    </Loading>
  );
}

export function DetailSkeleton() {
  return (
    <Loading>
      <Skeleton className="mb-6 h-40 rounded-2xl" />
      <div className="grid gap-6 lg:grid-cols-3">
        <Skeleton className="h-96 rounded-2xl lg:col-span-2" />
        <Skeleton className="h-72 rounded-2xl" />
      </div>
    </Loading>
  );
}

export function BoardSkeleton() {
  return (
    <Loading>
      <div className="flex gap-4 overflow-hidden">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-[26rem] min-w-[78vw] flex-1 rounded-2xl sm:min-w-60" />
        ))}
      </div>
    </Loading>
  );
}
