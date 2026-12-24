import { PageHeaderSkeleton, PageShell } from "@/components/page"
import { Skeleton } from "@/components/ui/skeleton"
import { skeletonKeys } from "@/lib/skeleton"

export default function loading() {
  return (
    <PageShell>
      <PageHeaderSkeleton />
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
        {skeletonKeys(6).map((key) => (
          <div
            key={key}
            className="flex flex-col gap-3 rounded-xl border bg-card p-5"
          >
            <Skeleton className="size-5" />
            <div className="space-y-1">
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-5 w-full" />
            </div>
            <div className="mt-auto flex items-center justify-between pt-1">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-4 w-32" />
            </div>
          </div>
        ))}
      </div>
    </PageShell>
  )
}
