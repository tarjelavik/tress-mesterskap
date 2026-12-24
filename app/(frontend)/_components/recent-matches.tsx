import { Star } from "lucide-react"
import Link from "next/link"
import FormattedDate from "@/components/date"
import { rankRows } from "@/lib/matchTable"
import type { MatchData } from "@/lib/types"
import PlayerPhoto from "./player-photo"

export default function RecentMatches({ matches }: { matches: MatchData[] }) {
  if (matches.length === 0) return null

  return (
    <section className="space-y-4">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Siste spill</h2>
          <p className="text-sm text-muted-foreground">Lavest sum vinner</p>
        </div>
        <Link
          href="/matches"
          className="text-sm font-medium text-emerald-600 hover:underline dark:text-emerald-400"
        >
          Alle spill →
        </Link>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        {matches.map((match) => {
          const rows = rankRows(match.results ?? []).slice(0, 3)
          return (
            <Link
              key={match._id}
              href="/matches"
              className="group space-y-3 rounded-2xl border bg-card p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg"
            >
              <div className="min-w-0">
                <div className="truncate font-semibold">{match.name}</div>
                {match.gameStart && (
                  <div className="text-xs text-muted-foreground">
                    <FormattedDate dateString={match.gameStart} />
                  </div>
                )}
              </div>
              <ol className="space-y-2">
                {rows.map((row, index) => (
                  <li
                    key={row.result.player?._id ?? index}
                    className="flex items-center gap-3"
                  >
                    <PlayerPhoto
                      name={row.result.player?.name ?? null}
                      image={row.result.player?.mainRepresentation}
                      size={32}
                    />
                    <span className="min-w-0 flex-1 truncate text-sm">
                      {row.result.player?.name}
                    </span>
                    {index === 0 && (
                      <Star className="size-4 fill-amber-400 text-amber-400" />
                    )}
                    <span className="font-mono text-sm tabular-nums">
                      {row.total}
                    </span>
                  </li>
                ))}
              </ol>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
