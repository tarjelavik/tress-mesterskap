import { notFound } from "next/navigation"
import MatchSummary from "@/app/(frontend)/matches/_components/match-summary"
import { PageHeader, PageShell } from "@/components/page"
import { getTournament } from "@/lib/api"

export default async function TournamentPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const [tournament] = await getTournament(id)
  if (!tournament) notFound()

  return (
    <PageShell>
      <PageHeader
        title={tournament.name}
        description={tournament.description}
      />
      <div className="grid grid-cols-1 gap-4">
        {tournament.matches.map((match) => (
          <MatchSummary key={match._id} match={match} />
        ))}
      </div>
    </PageShell>
  )
}
