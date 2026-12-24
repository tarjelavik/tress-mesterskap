import type { Metadata } from "next"
import { PageHeader, PageShell } from "@/components/page"
import { getAllLeaderboard, getMatchesByYear } from "@/lib/api"
import { getLeaderboard } from "@/lib/functions"
import LeaderboardTable from "./_components/leaderboard-table"
import YearNav from "./_components/year-nav"

export const metadata: Metadata = {
  title: "Resultatliste",
  description: "Resultatliste for VM i tress (på Vaksdal).",
}

export default async function LeaderBoardPage() {
  const [leaderboard, years] = await Promise.all([
    getAllLeaderboard(),
    getMatchesByYear(),
  ])
  const rows = getLeaderboard(leaderboard) ?? []

  return (
    <PageShell>
      <PageHeader
        title="Resultatliste"
        description="Sammenlagt for alle år. Velg et år for å se den sesongen."
      />
      <YearNav years={years} active={null} />
      <LeaderboardTable rows={rows} />
    </PageShell>
  )
}
