import Link from "next/link"
import PlayerPhoto from "@/app/(frontend)/_components/player-photo"
import FormattedDate from "@/components/date"
import { rankRows } from "@/lib/matchTable"
import type { MatchData } from "@/lib/types"

/**
 * A match in a list: who won and how the others finished. The whole card opens the
 * match page, which has the full score table.
 */
export default function MatchSummary({ match }: { match: MatchData }) {
  const rows = rankRows((match.results ?? []).filter((r) => r?.player?._id))
  const [winner, ...others] = rows

  return (
    <Link
      href={`/matches/${match._id}`}
      className="block space-y-3 rounded-xl border bg-card p-5 transition-colors hover:border-foreground/30"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="text-lg font-semibold leading-snug">{match.name}</h2>
        {match.gameStart && (
          <span className="text-xs text-muted-foreground">
            <FormattedDate dateString={match.gameStart} />
          </span>
        )}
      </div>

      {winner ? (
        <>
          <div className="flex items-center gap-3">
            <PlayerPhoto
              name={winner.result.player?.name ?? null}
              image={winner.result.player?.mainRepresentation}
              size={32}
            />
            <span className="min-w-0 flex-1 truncate font-medium">
              {winner.result.player?.name}
              <span role="img" aria-label="vinner">
                {" "}
                ⭐
              </span>
            </span>
            <span className="text-lg font-semibold tabular-nums">
              {winner.total}
            </span>
          </div>
          {others.length > 0 && (
            <ol className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
              {others.map((row) => (
                <li key={row.result.player?._id} className="tabular-nums">
                  {Math.ceil(row.placement)}. {row.result.player?.name}{" "}
                  <span className="text-foreground">{row.total}</span>
                </li>
              ))}
            </ol>
          )}
        </>
      ) : (
        <p className="text-sm text-muted-foreground">
          Ingen spillere er lagt til ennå.
        </p>
      )}
    </Link>
  )
}
