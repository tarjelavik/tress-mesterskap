import { PageHeaderSkeleton, PageShell } from "@/components/page"
import { Skeleton } from "@/components/ui/skeleton"
import { MatchCardsSkeleton } from "./_components/matches-skeleton"

export default function loading() {
  return (
    <PageShell>
      <PageHeaderSkeleton />
      <div className="space-y-4">
        <div className="space-y-3">
          {/* Phone: Filter button and sort order */}
          <div className="flex gap-2 lg:hidden">
            <Skeleton className="h-9 flex-1" />
            <Skeleton className="h-9 flex-1" />
          </div>
          {/* Desktop: the five inline filters */}
          <div className="hidden flex-wrap gap-2 lg:flex">
            <Skeleton className="h-9 w-[140px]" />
            <Skeleton className="h-9 w-[210px]" />
            <Skeleton className="h-9 w-[190px]" />
            <Skeleton className="h-9 w-[190px]" />
            <Skeleton className="h-9 w-[150px]" />
          </div>
          <div className="flex min-h-7 items-center">
            <Skeleton className="h-4 w-20" />
          </div>
        </div>
        <MatchCardsSkeleton />
      </div>
    </PageShell>
  )
}
