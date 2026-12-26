import { ChevronRight, ListOrderedIcon, SpadeIcon } from "lucide-react"
import { TOP_BAR } from "@/components/top-bar"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import YearSwitcher from "@/components/year-switcher"
import { getMatchesByYear } from "@/lib/api"

export default async function LeaderboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const years = await getMatchesByYear()

  return (
    <>
      <header className={TOP_BAR}>
        <div className="flex items-center gap-2 px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator
            orientation="vertical"
            className="mr-2 data-[orientation=vertical]:h-4"
          />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem className="hidden md:block">
                <BreadcrumbLink href="/" className="flex items-center gap-2">
                  <SpadeIcon className="size-4" />
                  VM i tress
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator>
                <ChevronRight />
              </BreadcrumbSeparator>
              <BreadcrumbItem className="hidden md:block">
                <BreadcrumbLink
                  href="/leaderboard"
                  className="flex items-center gap-2"
                >
                  <ListOrderedIcon className="size-4" />
                  Resultatliste
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator>
                <ChevronRight />
              </BreadcrumbSeparator>
              <BreadcrumbItem>
                <YearSwitcher years={years} />
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
      </header>
      {children}
    </>
  )
}
