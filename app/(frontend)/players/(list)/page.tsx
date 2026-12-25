import type { Metadata } from "next"
import { PageHeader, PageShell } from "@/components/page"
import { getAllLeaderboard, getAllPlayers } from "@/lib/api"
import { getLeaderboard } from "@/lib/functions"
import Players from "./_components/players"

export const metadata: Metadata = {
  title: "Spillere",
  description:
    "Liste over alle tress-spillerne som har deltatt i VM i tress (på Vaksdal).",
}

export default async function PlayersPage() {
  const [players, leaderboard] = await Promise.all([
    getAllPlayers(),
    getAllLeaderboard(),
  ])

  // Place in the overall ranking, best first. Players without games come last.
  const ranked = (getLeaderboard(leaderboard) ?? []).map((row) => row._id)
  const unranked = players
    .map((player) => player._id)
    .filter((id) => !ranked.includes(id))
  const positions = Object.fromEntries(
    [...ranked, ...unranked].map((id, position) => [id, position]),
  )
  return (
    <PageShell>
      <PageHeader
        title="Spillere"
        description={`${players.length} spillere har deltatt i VM i tress.`}
      />
      <Players players={players} positions={positions} />
    </PageShell>
  )
}
