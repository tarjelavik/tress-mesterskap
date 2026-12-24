import { Skeleton } from "@/components/ui/skeleton"
import { skeletonKeys } from "@/lib/skeleton"

/** The year pills: same size as the real ones (text-sm, py-1.5, border). */
export function YearNavSkeleton({ pills = 6 }: { pills?: number }) {
  return (
    <div className="flex flex-wrap gap-2">
      {skeletonKeys(pills).map((key) => (
        <Skeleton key={key} className="h-[34px] w-16 rounded-full" />
      ))}
    </div>
  )
}

/** Header, rows and the explanation under the table, as LeaderboardTable draws them. */
export function LeaderboardTableSkeleton({ rows = 12 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-xl border bg-card">
        <div className="flex h-[41px] items-center border-b px-4">
          <Skeleton className="h-3 w-4" />
        </div>
        <div className="divide-y">
          {skeletonKeys(rows).map((key) => (
            <div
              key={key}
              className="flex h-[49px] items-center md:h-[61px] gap-3 px-4"
            >
              <Skeleton className="h-4 w-4" />
              <Skeleton className="size-8 rounded-full" />
              <Skeleton className="h-4 w-32" />
              <Skeleton className="ml-auto h-5 w-10" />
              <Skeleton className="h-4 w-12" />
            </div>
          ))}
        </div>
      </div>
      <div className="max-w-3xl">
        {["a", "b", "c", "d", "e", "f"].map((key, index) => (
          <div
            key={key}
            className={`flex h-[19.5px] items-center ${index > 2 ? "sm:hidden" : ""}`}
          >
            <Skeleton
              className={
                index === 2 || index === 5 ? "h-3 w-2/3" : "h-3 w-full"
              }
            />
          </div>
        ))}
      </div>
    </div>
  )
}
