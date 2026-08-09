export function SkeletonLine({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-md bg-surface-2 ${className}`} />;
}

export function SkeletonCard() {
  return (
    <div className="card p-6">
      <SkeletonLine className="h-4 w-32" />
      <SkeletonLine className="mt-4 h-7 w-2/3" />
      <SkeletonLine className="mt-3 h-4 w-24" />
      <SkeletonLine className="mt-5 h-4 w-full" />
      <SkeletonLine className="mt-2 h-4 w-5/6" />
      <div className="mt-6 flex gap-3">
        <SkeletonLine className="h-10 w-40" />
        <SkeletonLine className="h-10 w-32" />
      </div>
    </div>
  );
}

export function SkeletonContestCard() {
  return (
    <div className="card p-5">
      <SkeletonLine className="h-3 w-20" />
      <SkeletonLine className="mt-3 h-5 w-3/4" />
      <SkeletonLine className="mt-3 h-4 w-1/2" />
      <SkeletonLine className="mt-4 h-8 w-full" />
    </div>
  );
}
