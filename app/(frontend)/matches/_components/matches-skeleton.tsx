import { Skeleton } from "@/components/ui/skeleton"
import { skeletonKeys } from "@/lib/skeleton"

/** One match in a list, as MatchSummary draws it: title, winner row, the others. */
export function MatchCardSkeleton() {
  return (
    <div className="space-y-3 rounded-xl border bg-card p-5">
      <div className="flex items-baseline justify-between gap-4">
        <Skeleton className="h-[27.5px] w-64 max-w-full" />
        <Skeleton className="hidden h-4 w-36 sm:block" />
      </div>
      <Skeleton className="h-8 w-full" />
      <Skeleton className="h-5 w-3/4" />
    </div>
  )
}

export function MatchCardsSkeleton({ count = 5 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-4">
      {skeletonKeys(count).map((key) => (
        <MatchCardSkeleton key={key} />
      ))}
    </div>
  )
}
