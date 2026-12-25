import type { ReactNode } from "react"
import { cn } from "@/components/lib/utils"
import { Skeleton } from "@/components/ui/skeleton"

/** The padded column every page's content sits in. */
export function PageShell({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-1 flex-col gap-8 p-4 pt-0 md:p-8 md:pt-0",
        className,
      )}
    >
      {children}
    </div>
  )
}

/** Page title with an optional line of context and actions on the right. */
export function PageHeader({
  title,
  description,
  actions,
}: {
  title: ReactNode
  description?: ReactNode
  actions?: ReactNode
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0 space-y-1">
        <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
        {description && (
          <p className="max-w-2xl text-sm text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {actions}
    </div>
  )
}

/**
 * Placeholder with the same box sizes as PageHeader (a 36 px title line and a
 * 20 px description line), so the page does not move when the real one arrives.
 */
export function PageHeaderSkeleton({
  description = true,
  wrapsOnPhone = false,
}: {
  description?: boolean
  /** The real description runs to two lines on a phone. */
  wrapsOnPhone?: boolean
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0 space-y-1">
        <Skeleton className="h-9 w-56" />
        {description && (
          <div className="space-y-0">
            <Skeleton className="h-5 w-full max-w-md" />
            {wrapsOnPhone && <Skeleton className="mt-0 h-5 w-2/3 sm:hidden" />}
          </div>
        )}
      </div>
    </div>
  )
}

/** A short message centred on the page, for "not found" and error screens. */
export function CenteredMessage({
  title,
  description,
  actions,
}: {
  title: ReactNode
  description: ReactNode
  actions?: ReactNode
}) {
  return (
    <div className="flex min-h-[calc(100svh-1rem)] flex-1 flex-col items-center justify-center gap-6 p-4 text-center">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
        <p className="mx-auto max-w-md text-sm text-muted-foreground">
          {description}
        </p>
      </div>
      {actions && (
        <div className="flex flex-wrap justify-center gap-2">{actions}</div>
      )}
    </div>
  )
}
