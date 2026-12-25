import type { Metadata } from "next"
import { notFound } from "next/navigation"
import Podium from "@/app/(frontend)/_components/podium"
import { PageHeader, PageShell } from "@/components/page"
import { getAllPlayersByYear, getMatchesByYear } from "@/lib/api"
import { getLeaderboard } from "@/lib/functions"
import LeaderboardTable from "../_components/leaderboard-table"
import YearNav from "../_components/year-nav"

export const metadata: Metadata = {
  title: "Resultatliste",
  description: "Resultatliste for VM i tress (på Vaksdal).",
}

export default async function LeaderBoardByYearPage({
  params,
}: {
  params: Promise<{ year: string }>
}) {
  const { year } = await params
  const [leaderboards, years] = await Promise.all([
    getAllPlayersByYear(year),
    getMatchesByYear(),
  ])
  // Only years that have games are real pages.
  if (!years.includes(year)) notFound()
  const rows = getLeaderboard(leaderboards) ?? []
  const isSeasonOver = new Date().getFullYear() > Number.parseInt(year, 10)

  // The champions of a finished season, shown as the same podium as on the front page.
  const standings = rows
    .filter((row) => !row.provisional)
    .slice(0, 3)
    .map((row) => ({
      player: {
        _id: row._id,
        name: row.name,
        mainRepresentation: row.image,
        games: [],
      },
      rating: row.rating,
      wins: row.wins,
      played: row.played,
      average: row.average,
    }))

  return (
    <PageShell>
      <PageHeader
        title={`Resultatliste ${year}`}
        description={`Sesongen ${year}.`}
      />
      <YearNav years={years} active={year} />
      {isSeasonOver && standings.length > 0 && (
        <Podium standings={standings} year={Number(year)} showLink={false} />
      )}
      <LeaderboardTable rows={rows} />
    </PageShell>
  )
}
