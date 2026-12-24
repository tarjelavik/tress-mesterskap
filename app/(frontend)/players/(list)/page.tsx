import type { Metadata } from "next"
import { PageHeader, PageShell } from "@/components/page"
import { getAllPlayers } from "@/lib/api"
import Players from "./_components/players"

export const metadata: Metadata = {
  title: "Spillere",
  description:
    "Liste over alle tress-spillerne som har deltatt i VM i tress (på Vaksdal).",
}

export default async function PlayersPage() {
  const players = await getAllPlayers()
  return (
    <PageShell>
      <PageHeader
        title="Spillere"
        description={`${players.length} spillere har deltatt i VM i tress.`}
      />
      <Players players={players} />
    </PageShell>
  )
}
