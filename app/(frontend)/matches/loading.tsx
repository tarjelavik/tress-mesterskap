import { PageShell } from "@/components/page"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { skeletonKeys } from "@/lib/skeleton"

export default function loading() {
  return (
    <PageShell>
      <div className="flex items-center justify-between space-y-2">
        <Skeleton className="h-9 w-24" />
      </div>
      <div className="grid grid-cols-1 gap-4">
        {skeletonKeys(5).map((key) => (
          <Card key={key} className="p-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Skeleton className="h-6 w-48" />
                <Skeleton className="h-5 w-20" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </div>
            </div>
          </Card>
        ))}
      </div>
    </PageShell>
  )
}
