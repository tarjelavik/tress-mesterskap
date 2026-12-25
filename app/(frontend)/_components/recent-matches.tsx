import Link from "next/link"
import FormattedDate from "@/components/date"
import { rankRows } from "@/lib/matchTable"
import type { MatchData } from "@/lib/types"
import PlayerPhoto from "./player-photo"

export default function RecentMatches({ matches }: { matches: MatchData[] }) {
  if (matches.length === 0) return null

  return (
    <section className="space-y-4">
      <div className="flex items-baseline justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Siste spill</h2>
          <p className="text-sm text-muted-foreground">Lavest sum vinner</p>
        </div>
        <Link
          href="/matches"
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          Alle spill →
        </Link>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        {matches.map((match) => {
          const rows = rankRows(match.results ?? [])
          return (
            <Link
              key={match._id}
              href={`/matches/${match._id}`}
              className="space-y-4 rounded-xl border bg-card p-5 transition-colors hover:border-foreground/30"
            >
              {match.gameStart && (
                <div className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                  <FormattedDate dateString={match.gameStart} />
                </div>
              )}
              <ol className="space-y-2.5">
                {rows.map((row, index) => (
                  <li
                    key={row.result.player?._id ?? index}
                    className="flex items-center gap-3"
                  >
                    <PlayerPhoto
                      name={row.result.player?.name ?? null}
                      image={row.result.player?.mainRepresentation}
                      size={28}
                    />
                    <span
                      className={`min-w-0 flex-1 truncate text-sm ${index === 0 ? "font-semibold" : "text-muted-foreground"}`}
                    >
                      {row.result.player?.name}
                    </span>
                    <span
                      className={`font-mono text-sm tabular-nums ${index === 0 ? "font-semibold" : "text-muted-foreground"}`}
                    >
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
