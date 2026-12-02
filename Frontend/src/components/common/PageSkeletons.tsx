import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

/** Grid of KPI metric cards for dashboard and analytics headers. */
export function StatsGridSkeleton({
  count = 4,
  colsClassName = 'grid-cols-2 lg:grid-cols-4',
}: {
  count?: number;
  colsClassName?: string;
}) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading metrics"
      className={cn('grid gap-4', colsClassName)}
    >
      {Array.from({ length: count }).map((_, index) => (
        <Card key={index}>
          <CardContent className="space-y-2.5 p-5">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-7 w-16" />
            <Skeleton className="h-3 w-20" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

/** Responsive grid of cards for test library, drills, writing prompts, and plans. */
export function CardGridSkeleton({
  count = 6,
  colsClassName = 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3',
  showFooter = true,
}: {
  count?: number;
  colsClassName?: string;
  showFooter?: boolean;
}) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading cards"
      className={cn('grid gap-4', colsClassName)}
    >
      {Array.from({ length: count }).map((_, index) => (
        <Card key={index} className="flex flex-col">
          <CardHeader className="space-y-2.5 pb-3">
            <div className="flex items-center justify-between gap-2">
              <Skeleton className="h-5 w-20 rounded-full" />
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
            <Skeleton className="h-5 w-4/5" />
            <Skeleton className="h-3.5 w-3/5" />
          </CardHeader>
          <CardContent className="flex-1 space-y-2">
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-11/12" />
            <div className="flex gap-2 pt-2">
              <Skeleton className="h-5 w-14 rounded-full" />
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
          </CardContent>
          {showFooter ? (
            <CardFooter className="gap-2 pt-3">
              <Skeleton className="h-9 w-full" />
              <Skeleton className="h-9 w-24 shrink-0" />
            </CardFooter>
          ) : null}
        </Card>
      ))}
    </div>
  );
}

/** Full overview dashboard skeleton with hero header, 6 KPIs, 2 charts, and lower bento panels. */
export function DashboardSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading dashboard overview" className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-8 w-64" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-9 w-32" />
          <Skeleton className="h-9 w-28" />
        </div>
      </div>

      <StatsGridSkeleton count={6} colsClassName="grid-cols-2 lg:grid-cols-3 xl:grid-cols-6" />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="space-y-2">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-3.5 w-64" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-60 w-full rounded-lg" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="space-y-2">
            <Skeleton className="h-5 w-44" />
            <Skeleton className="h-3.5 w-56" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-60 w-full rounded-lg" />
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <Skeleton className="h-5 w-48" />
          </CardHeader>
          <CardContent className="space-y-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <Skeleton key={idx} className="h-16 w-full rounded-lg" />
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <Skeleton className="h-5 w-44" />
          </CardHeader>
          <CardContent className="space-y-3">
            {Array.from({ length: 4 }).map((_, idx) => (
              <Skeleton key={idx} className="h-12 w-full rounded-lg" />
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

/** Analytics and result detail skeleton: KPI bar + charts + weak-type rows. */
export function AnalyticsSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading analytics" className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-7 w-56" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <StatsGridSkeleton count={4} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <Skeleton className="h-5 w-48" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-56 w-full rounded-lg" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <Skeleton className="h-5 w-52" />
          </CardHeader>
          <CardContent className="space-y-4">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="space-y-2">
                <div className="flex justify-between">
                  <Skeleton className="h-3.5 w-36" />
                  <Skeleton className="h-3.5 w-16" />
                </div>
                <Skeleton className="h-2.5 w-full rounded-full" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

/** Split exam workspace skeleton: control header + reading passage + question answer sheet. */
export function ExamWorkspaceSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading exam workspace"
      className="flex min-h-[75vh] flex-col gap-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-card p-3">
        <div className="space-y-1.5">
          <Skeleton className="h-5 w-56" />
          <Skeleton className="h-3.5 w-36" />
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="h-8 w-24" />
          <Skeleton className="h-8 w-24" />
          <Skeleton className="h-9 w-28" />
        </div>
      </div>
      <div className="grid flex-1 grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <div className="space-y-4">
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="h-4 w-1/2" />
            {Array.from({ length: 8 }).map((_, index) => (
              <Skeleton key={index} className="h-3.5 w-full" />
            ))}
            <Skeleton className="h-3.5 w-4/5" />
          </div>
        </Card>
        <Card className="p-5">
          <div className="space-y-4">
            <Skeleton className="h-5 w-48" />
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="space-y-2.5 rounded-lg border p-4">
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-9 w-full" />
                <Skeleton className="h-9 w-full" />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

/** Split two-column studio skeleton for Writing & Speaking workspaces and Grammar lessons. */
export function SplitStudioSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading studio"
      className="grid grid-cols-1 gap-6 lg:grid-cols-12"
    >
      <Card className="lg:col-span-5">
        <CardHeader className="space-y-2">
          <Skeleton className="h-5 w-44" />
          <Skeleton className="h-3.5 w-64 max-w-full" />
        </CardHeader>
        <CardContent className="space-y-3">
          <Skeleton className="h-24 w-full rounded-lg" />
          <Skeleton className="h-24 w-full rounded-lg" />
          <Skeleton className="h-24 w-full rounded-lg" />
        </CardContent>
      </Card>
      <Card className="lg:col-span-7">
        <CardHeader className="space-y-2">
          <Skeleton className="h-6 w-2/3" />
          <Skeleton className="h-4 w-1/3" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-52 w-full rounded-lg" />
          <div className="flex flex-wrap gap-2">
            <Skeleton className="h-9 w-28" />
            <Skeleton className="h-9 w-36" />
            <Skeleton className="h-9 w-32" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

/** Vertical row list skeleton for notifications, leaderboard rows, study tasks, and logs. */
export function ListRowsSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div role="status" aria-busy="true" aria-label="Loading list" className="space-y-3">
      {Array.from({ length: rows }).map((_, index) => (
        <Card key={index}>
          <CardContent className="flex items-center justify-between gap-4 p-4">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <Skeleton className="h-9 w-9 shrink-0 rounded-full" />
              <div className="min-w-0 flex-1 space-y-2">
                <Skeleton className="h-4 w-48 max-w-full" />
                <Skeleton className="h-3 w-72 max-w-full" />
              </div>
            </div>
            <Skeleton className="h-6 w-20 shrink-0 rounded-full" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

/** Settings / profile form card skeleton. */
export function FormCardSkeleton({ fields = 5 }: { fields?: number }) {
  return (
    <Card role="status" aria-busy="true" aria-label="Loading settings form">
      <CardHeader className="space-y-2">
        <Skeleton className="h-6 w-52" />
        <Skeleton className="h-3.5 w-72 max-w-full" />
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {Array.from({ length: fields }).map((_, index) => (
            <div key={index} className="space-y-2">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-10 w-full rounded-md" />
            </div>
          ))}
        </div>
        <div className="flex justify-end pt-2">
          <Skeleton className="h-10 w-36" />
        </div>
      </CardContent>
    </Card>
  );
}

/** Multi-tier subscription pricing grid skeleton. */
export function PricingGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading subscription plans"
      className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4"
    >
      {Array.from({ length: count }).map((_, index) => (
        <Card key={index} className="flex flex-col">
          <CardHeader className="space-y-2.5">
            <Skeleton className="h-5 w-24 rounded-full" />
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-3.5 w-full" />
          </CardHeader>
          <CardContent className="flex-1 space-y-2.5">
            {Array.from({ length: 4 }).map((__, idx) => (
              <Skeleton key={idx} className="h-3.5 w-5/6" />
            ))}
          </CardContent>
          <CardFooter>
            <Skeleton className="h-10 w-full" />
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
