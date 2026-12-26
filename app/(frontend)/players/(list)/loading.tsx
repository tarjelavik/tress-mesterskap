import { PageHeaderSkeleton, PageShell } from "@/components/page"
import { Skeleton } from "@/components/ui/skeleton"
import { skeletonKeys } from "@/lib/skeleton"

export default function loading() {
  return (
    <PageShell>
      <PageHeaderSkeleton />
      <div className="@container flex flex-col gap-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-1 gap-5 @min-[340px]:grid-cols-2 @min-[520px]:grid-cols-3 @min-[700px]:grid-cols-4 @min-[900px]:grid-cols-5">
          {skeletonKeys(10).map((key) => (
            // Same wrapper as the real card: cqw units need their own container.
            <div
              key={key}
              className="@container mx-auto w-full max-w-[17rem] min-[380px]:max-w-none"
            >
              <div className="relative aspect-[5/7] overflow-hidden rounded-[6cqw] border border-neutral-300 bg-[#fbfaf6] shadow-[0_1px_2px_rgba(0,0,0,0.12),0_6px_14px_-6px_rgba(0,0,0,0.25)]">
                <Skeleton className="absolute inset-x-[18.5cqw] top-[13cqw] bottom-[29cqw] rounded-none bg-neutral-200" />
                <Skeleton className="absolute inset-x-[30cqw] bottom-[5cqw] h-[5cqw] bg-neutral-200" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </PageShell>
  )
}
