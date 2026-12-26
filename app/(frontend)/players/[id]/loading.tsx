import { PageShell } from "@/components/page"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { skeletonKeys } from "@/lib/skeleton"

/**
 * Mirrors the player page box for box: portrait and name, four stat cards and the
 * two chart cards, with the same paddings and chart heights.
 */
export default function loading() {
  return (
    <PageShell>
      <div className="flex items-center gap-5">
        <Skeleton className="size-24 shrink-0 rounded-full" />
        <div className="min-w-0 space-y-1">
          <Skeleton className="h-9 w-56" />
          <Skeleton className="h-5 w-40" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {skeletonKeys(4).map((key) => (
          <Card key={key}>
            <CardHeader className="pb-2">
              <Skeleton className="h-[21px] w-20" />
            </CardHeader>
            <CardContent className="space-y-1">
              <Skeleton className="h-9 w-16" />
              <Skeleton className="h-8 w-full lg:h-4" />
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {skeletonKeys(2).map((key) => (
          <Card key={key}>
            <CardHeader className="pb-2">
              <Skeleton className="h-6 w-40" />
              <Skeleton className="h-10 w-full max-w-md" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-[320px] w-full" />
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="pb-2">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-5 w-full max-w-2xl" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-9 w-[130px]" />
          <Skeleton className="h-[320px] w-full sm:h-[420px]" />
        </CardContent>
      </Card>
    </PageShell>
  )
}
