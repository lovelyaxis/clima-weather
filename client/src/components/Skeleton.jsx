export function Skeleton({ className = '' }) {
  return (
    <div
      className={`animate-pulse rounded-xl bg-ink-200/70 dark:bg-white/10 ${className}`}
      aria-hidden="true"
    />
  )
}

export function StatsSkeleton({ count = 4 }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="card p-6">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="mt-4 h-10 w-20" />
          <Skeleton className="mt-4 h-3 w-32" />
        </div>
      ))}
    </div>
  )
}

export function CardsSkeleton({ count = 6 }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="card p-6">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="mt-3 h-6 w-2/3" />
          <Skeleton className="mt-3 h-3 w-full" />
          <Skeleton className="mt-2 h-3 w-4/5" />
          <Skeleton className="mt-8 h-10 w-28" />
          <div className="mt-6 flex gap-2">
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function DetailSkeleton() {
  return (
    <div className="space-y-8">
      <Skeleton className="h-4 w-32" />
      <div className="card p-8">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="mt-4 h-12 w-2/3" />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      </div>
      <Skeleton className="h-80 w-full rounded-[22px]" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Skeleton className="h-56 w-full rounded-[22px]" />
        <Skeleton className="h-56 w-full rounded-[22px]" />
        <Skeleton className="h-56 w-full rounded-[22px]" />
      </div>
    </div>
  )
}
