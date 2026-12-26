import { cn } from "@/components/lib/utils"
import { PageHeaderSkeleton, PageShell } from "@/components/page"
import { Skeleton } from "@/components/ui/skeleton"
import { skeletonKeys } from "@/lib/skeleton"
import {
  CARD_BOX,
  CARD_FACE,
  INDEX_BOTTOM,
  INDEX_TOP,
  NAME_BLOCK,
  PICTURE_FRAME,
} from "./_components/card-layout"

/** A corner index: the rank above the suit symbol. */
function Corner({ className }: { className: string }) {
  return (
    <div
      className={cn(
        "absolute flex flex-col items-center gap-[2cqw]",
        className,
      )}
    >
      <Skeleton className="h-[11cqw] w-[9cqw] bg-neutral-200" />
      <Skeleton className="size-[9cqw] rounded-full bg-neutral-200" />
    </div>
  )
}

export default function loading() {
  return (
    <PageShell>
      <PageHeaderSkeleton />
      <div className="@container flex flex-col gap-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-1 gap-5 @min-[340px]:grid-cols-2 @min-[520px]:grid-cols-3 @min-[700px]:grid-cols-4 @min-[900px]:grid-cols-5">
          {skeletonKeys(10).map((key) => (
            // Built from the same pieces as the real card, so it has the same shape.
            <div key={key} className={CARD_BOX}>
              <div className={CARD_FACE}>
                <Corner className={INDEX_TOP} />
                <Corner className={cn(INDEX_BOTTOM)} />
                <Skeleton
                  className={cn(
                    PICTURE_FRAME,
                    "rounded-none border border-neutral-300 bg-neutral-200",
                  )}
                />
                <div
                  className={cn(
                    NAME_BLOCK,
                    "flex flex-col items-center gap-[2.5cqw]",
                  )}
                >
                  <Skeleton className="h-[5.8cqw] w-[80%] bg-neutral-200" />
                  <Skeleton className="h-[5cqw] w-[55%] bg-neutral-200" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </PageShell>
  )
}
