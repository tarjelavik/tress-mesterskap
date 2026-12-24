import { ChevronLeft, ChevronRight } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import {
  type MatchFilters,
  matchFiltersToSearch,
  pageWindow,
} from "@/lib/matchFilters"

export function MatchPagination({
  filters,
  pages,
}: {
  filters: MatchFilters
  pages: number
}) {
  if (pages <= 1) return null
  const href = (page: number) =>
    `/matches${matchFiltersToSearch({ ...filters, page })}`
  const { page } = filters

  return (
    <nav
      aria-label="Sider"
      className="flex flex-wrap items-center justify-center gap-1 pt-2"
    >
      <Button variant="ghost" size="sm" asChild disabled={page <= 1}>
        {page <= 1 ? (
          <span aria-disabled>
            <ChevronLeft className="size-4" />
            <span className="hidden sm:inline">Forrige</span>
          </span>
        ) : (
          <Link href={href(page - 1)}>
            <ChevronLeft className="size-4" />
            <span className="hidden sm:inline">Forrige</span>
          </Link>
        )}
      </Button>
      {pageWindow(page, pages).map((item, index) =>
        item === null ? (
          // biome-ignore lint/suspicious/noArrayIndexKey: gaps have no identity
          <span key={`gap-${index}`} className="px-1 text-muted-foreground">
            …
          </span>
        ) : (
          <Button
            key={item}
            variant={item === page ? "outline" : "ghost"}
            size="sm"
            className="min-w-9"
            asChild
          >
            <Link
              href={href(item)}
              aria-current={item === page ? "page" : undefined}
            >
              {item}
            </Link>
          </Button>
        ),
      )}
      <Button variant="ghost" size="sm" asChild disabled={page >= pages}>
        {page >= pages ? (
          <span aria-disabled>
            <span className="hidden sm:inline">Neste</span>
            <ChevronRight className="size-4" />
          </span>
        ) : (
          <Link href={href(page + 1)}>
            <span className="hidden sm:inline">Neste</span>
            <ChevronRight className="size-4" />
          </Link>
        )}
      </Button>
    </nav>
  )
}
