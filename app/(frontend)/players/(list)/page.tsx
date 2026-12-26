import type { Metadata } from "next"
import { PageHeader, PageShell } from "@/components/page"
import { getAllLeaderboard, getAllPlayers } from "@/lib/api"
import { spreadOverDeck } from "@/lib/cardRank"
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

  // Each player's card, by rating: players without games come last. Spread over
  // the whole deck, so a big gap in rating means a big gap in cards.
  const rows = getLeaderboard(leaderboard) ?? []
  const ranked = rows.map((row) => ({ id: row._id, rating: row.rating }))
  const records = Object.fromEntries(
    rows.map((row) => [row._id, { wins: row.wins, games: row.played }]),
  )
  const rankedIds = new Set(ranked.map((row) => row.id))
  const positions = spreadOverDeck(ranked)
  let next = ranked.length > 0 ? positions[ranked[ranked.length - 1].id] + 1 : 0
  for (const player of players) {
    if (!rankedIds.has(player._id)) positions[player._id] = next++
  }
  return (
    <PageShell>
      <PageHeader
        title="Spillere"
        description={`${players.length} spillere har deltatt i VM i tress.`}
      />
      <Players players={players} positions={positions} records={records} />
    </PageShell>
  )
}
