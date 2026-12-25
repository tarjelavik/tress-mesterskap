import { PageHeaderSkeleton, PageShell } from "@/components/page"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { skeletonKeys } from "@/lib/skeleton"

export default function loading() {
  return (
    <PageShell>
      <PageHeaderSkeleton />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {skeletonKeys(4).map((key) => (
          <Card key={key}>
            <CardHeader className="pb-2">
              <Skeleton className="h-[21px] w-20" />
            </CardHeader>
            <CardContent className="space-y-1">
              <Skeleton className="h-9 w-24" />
              <Skeleton className="h-4 w-16" />
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="overflow-hidden rounded-lg border">
        <Skeleton className="h-10 w-full rounded-none" />
        <div className="divide-y">
          {skeletonKeys(5).map((key) => (
            <Skeleton key={key} className="h-[45px] w-full rounded-none" />
          ))}
        </div>
      </div>
    </PageShell>
  )
}
