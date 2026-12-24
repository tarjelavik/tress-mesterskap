import { PageShell } from "@/components/page"
import { Skeleton } from "@/components/ui/skeleton"
import { skeletonKeys } from "@/lib/skeleton"

export default function loading() {
  return (
    <PageShell>
      <div className="space-y-2">
        <Skeleton className="h-9 w-32" />
        <Skeleton className="h-4 w-64" />
      </div>
      <div className="@container">
        <div className="grid grid-cols-1 gap-5 @min-[340px]:grid-cols-2 @min-[520px]:grid-cols-3 @min-[700px]:grid-cols-4 @min-[900px]:grid-cols-5">
          {skeletonKeys(10).map((key) => (
            <div
              key={key}
              className="relative mx-auto aspect-[5/7] w-full max-w-[17rem] rounded-2xl border border-neutral-300 bg-[#fbfaf6] @min-[340px]:max-w-none"
            >
              <Skeleton className="absolute inset-x-[18.5%] top-[9.3%] bottom-[20.7%] rounded-none bg-neutral-200" />
              <Skeleton className="absolute inset-x-[30%] bottom-[5%] h-[5%] bg-neutral-200" />
            </div>
          ))}
        </div>
      </div>
    </PageShell>
  )
}
