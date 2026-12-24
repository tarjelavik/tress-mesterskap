import { SpadeIcon } from "lucide-react"
import LiveStreaming from "@/components/live-streaming"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import {
  getAllLeaderboard,
  getAllMatchesForHome,
  getHomeStats,
} from "@/lib/api"
import { bestGameEver, latestYear, yearStandings } from "@/lib/home"
import ExploreTiles from "./_components/explore-tiles"
import Hero from "./_components/hero"
import Podium from "./_components/podium"
import RecentMatches from "./_components/recent-matches"
import StatsStrip from "./_components/stats-strip"

/** Staggers the sections in as the page loads. */
const reveal = (step: number) => ({
  className:
    "animate-in fade-in slide-in-from-bottom-2 duration-500 fill-mode-both",
  style: { animationDelay: `${step * 70}ms` },
})

export default async function Home() {
  const [players, stats, recentMatches] = await Promise.all([
    getAllLeaderboard(),
    getHomeStats(),
    getAllMatchesForHome(),
  ])
  const year = latestYear(players)
  const standings = year ? yearStandings(players, year) : []
  const record = bestGameEver(players)
  const since = stats.firstGame ? Number(stats.firstGame.slice(0, 4)) : null

  return (
    <>
      <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
        <div className="flex items-center gap-2 px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator
            orientation="vertical"
            className="mr-2 data-[orientation=vertical]:h-4"
          />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="/" className="flex items-center gap-2">
                  <SpadeIcon className="size-4" />
                  VM i tress
                </BreadcrumbLink>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
      </header>
      <div className="flex flex-1 flex-col gap-10 p-4 pt-0 md:p-8 md:pt-0 min-w-0">
        <div {...reveal(0)}>
          <Hero since={since} />
        </div>

        <div {...reveal(1)}>
          <LiveStreaming />
        </div>

        <div {...reveal(2)}>
          <StatsStrip
            stats={[
              { label: "Spill spilt", value: stats.matches },
              { label: "Spillere", value: stats.players },
              { label: "Turneringer", value: stats.tournaments },
              {
                label: "Rekordsum",
                value: record?.total ?? "–",
                hint: record
                  ? `${record.player.name}, ${record.gameStart?.slice(0, 4)}`
                  : undefined,
              },
            ]}
          />
        </div>

        {year && (
          <div {...reveal(3)}>
            <Podium standings={standings} year={year} />
          </div>
        )}

        <div {...reveal(4)}>
          <RecentMatches matches={recentMatches.slice(0, 3)} />
        </div>

        <div {...reveal(5)}>
          <ExploreTiles />
        </div>
      </div>
    </>
  )
}
