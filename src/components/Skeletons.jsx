export function AnimeCardSkeleton() {
  return (
    <div aria-hidden>
      <div className="skeleton aspect-[2/3] rounded-2xl" />
      <div className="skeleton mt-3 h-4 w-4/5 rounded" />
      <div className="skeleton mt-2 h-3 w-2/5 rounded" />
    </div>
  );
}

export function AnimeGridSkeleton({ count = 12, className = '' }) {
  return (
    <div className={`grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 ${className}`} role="status" aria-label="Loading">
      {Array.from({ length: count }, (_, i) => (
        <AnimeCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function RankRowSkeleton() {
  return (
    <div className="flex gap-4 rounded-2xl border border-line/70 bg-panel/60 p-3" aria-hidden>
      <div className="skeleton h-32 w-24 shrink-0 rounded-xl" />
      <div className="flex-1 space-y-2 py-2">
        <div className="skeleton h-4 w-2/3 rounded" />
        <div className="skeleton h-3 w-1/3 rounded" />
        <div className="skeleton h-3 w-full rounded" />
        <div className="skeleton h-3 w-5/6 rounded" />
      </div>
    </div>
  );
}

export function DetailsSkeleton() {
  return (
    <div role="status" aria-label="Loading">
      <div className="skeleton h-72 w-full" />
      <div className="mx-auto -mt-32 flex max-w-7xl gap-8 px-4 sm:px-6 lg:px-8">
        <div className="skeleton hidden aspect-[2/3] w-60 shrink-0 rounded-2xl md:block" />
        <div className="mt-36 flex-1 space-y-3">
          <div className="skeleton h-9 w-2/3 rounded" />
          <div className="skeleton h-4 w-1/3 rounded" />
          <div className="skeleton h-24 w-full rounded" />
        </div>
      </div>
    </div>
  );
}
