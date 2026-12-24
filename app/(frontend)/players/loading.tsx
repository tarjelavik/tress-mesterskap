import { PageShell } from "@/components/page"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { skeletonKeys } from "@/lib/skeleton"

export default function loading() {
  return (
    <PageShell>
      <div className="flex items-center justify-between space-y-2">
        <Skeleton className="h-9 w-32" />
      </div>
      <div className="grid gap-4 grid-cols-1 min-[380px]:grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
        {skeletonKeys(12).map((key) => (
          <Card
            key={key}
            className="aspect-[5/7] overflow-hidden rounded-[6%] bg-[#fbfaf6] dark:bg-neutral-200"
          >
            <div className="flex flex-row justify-between items-center gap-3 p-3 shrink-0">
              <Skeleton className="w-8 h-8 rounded-full" />
              <Skeleton className="h-4 w-24" />
            </div>
            <div className="flex flex-1 p-0 relative overflow-hidden min-h-0">
              <Skeleton className="w-full h-full" />
            </div>
            <div className="flex flex-row-reverse shrink-0 items-end justify-between content-center p-3">
              <Skeleton className="w-8 h-8 rounded-full" />
              <Skeleton className="h-4 w-20" />
            </div>
          </Card>
        ))}
      </div>
    </PageShell>
  )
}
