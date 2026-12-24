import { Trophy } from "lucide-react"
import Link from "next/link"
import FormattedDate from "@/components/date"
import { PageHeader, PageShell } from "@/components/page"
import { getAllTournaments } from "@/lib/api"

export default async function TournamentsPage() {
  const tournaments = await getAllTournaments()
  return (
    <PageShell>
      <PageHeader
        title="Turneringer"
        description="Cuper og mesterskap i tress."
      />
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
        {tournaments.map((tournament) => (
          <Link
            href={`/tournaments/${tournament._id}`}
            key={tournament._id}
            className="group flex flex-col gap-3 rounded-xl border bg-card p-5 transition-colors hover:border-foreground/30"
          >
            <Trophy className="size-5 text-muted-foreground transition-colors group-hover:text-foreground" />
            <div className="min-w-0 space-y-1">
              <h2 className="truncate font-semibold">{tournament.name}</h2>
              {tournament.description && (
                <p className="line-clamp-2 text-sm text-muted-foreground">
                  {tournament.description}
                </p>
              )}
            </div>
            <div className="mt-auto flex items-center justify-between pt-1 text-xs text-muted-foreground">
              <span className="uppercase tracking-wider">
                {tournament.matches.length} spill
              </span>
              {tournament.gameStart && (
                <FormattedDate dateString={tournament.gameStart} />
              )}
            </div>
          </Link>
        ))}
      </div>
    </PageShell>
  )
}
