import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { skeletonKeys } from "@/lib/skeleton"

/** One match card: title and date, then the score table (header plus a few rows). */
export function MatchCardSkeleton() {
  return (
    <Card>
      <CardHeader className="pb-3">
        <Skeleton className="h-7 w-64 max-w-full" />
        <Skeleton className="h-4 w-40" />
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="divide-y">
          <Skeleton className="h-[41px] w-full rounded-none" />
          {skeletonKeys(5).map((key) => (
            <Skeleton key={key} className="h-[45px] w-full rounded-none" />
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

export function MatchCardsSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-4">
      {skeletonKeys(count).map((key) => (
        <MatchCardSkeleton key={key} />
      ))}
    </div>
  )
}
