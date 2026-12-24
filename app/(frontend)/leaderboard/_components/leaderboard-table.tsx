import Link from "next/link"
import PlayerPhoto from "@/app/(frontend)/_components/player-photo"
import { cn } from "@/components/lib/utils"
import type { getLeaderboard } from "@/lib/functions"
import { formatExpectedWins, formatRating } from "@/lib/rating"

type Row = NonNullable<ReturnType<typeof getLeaderboard>>[number]

export default function LeaderboardTable({ rows }: { rows: Row[] }) {
  if (rows.length === 0) {
    return (
      <p className="py-12 text-center text-muted-foreground">
        Ingen spill registrert ennå.
      </p>
    )
  }

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-xl border bg-card">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-xs tracking-wider text-muted-foreground uppercase">
              <th className="w-12 py-3 pr-2 pl-4 font-medium">#</th>
              <th className="py-3 font-medium">Spiller</th>
              <th className="py-3 text-right font-medium">Poeng</th>
              <th className="py-3 pr-4 pl-4 text-right font-medium sm:pl-6 sm:pr-0">
                Seire
              </th>
              <th className="hidden py-3 pr-4 pl-6 text-right font-medium sm:table-cell">
                Snitt
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {rows.map((row, index) => (
              <tr key={row._id} className="hover:bg-muted/40">
                <td
                  className={cn(
                    "py-3 pr-2 pl-4 tabular-nums",
                    index === 0 ? "font-semibold" : "text-muted-foreground",
                  )}
                >
                  {index + 1}
                </td>
                <td className="py-2">
                  <Link
                    href={`/players/${row._id}`}
                    className="flex max-w-[9.5rem] items-center gap-3 hover:underline sm:max-w-none"
                  >
                    <PlayerPhoto name={row.name} image={row.image} size={32} />
                    <span
                      className={cn(
                        "min-w-0 truncate",
                        index === 0 && "font-semibold",
                      )}
                    >
                      {row.name}
                    </span>
                    {row.provisional && (
                      <span className="hidden shrink-0 rounded-full border px-2 py-0.5 text-[11px] text-muted-foreground sm:inline">
                        få kamper
                      </span>
                    )}
                  </Link>
                </td>
                <td className="py-3 text-right text-base font-semibold tabular-nums">
                  {formatRating(row.rating)}
                </td>
                <td className="py-3 pr-4 pl-4 text-right whitespace-nowrap tabular-nums sm:pr-0 sm:pl-6">
                  <span className="font-medium">{row.wins}</span>
                  <span className="text-muted-foreground"> / {row.played}</span>
                  <div className="hidden text-xs text-muted-foreground md:block">
                    ventet {formatExpectedWins(row.expectedWins)}
                  </div>
                </td>
                <td className="hidden py-3 pr-4 pl-6 text-right tabular-nums sm:table-cell">
                  {row.average}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="max-w-3xl text-xs leading-relaxed text-muted-foreground">
        <strong className="font-medium text-foreground">Poeng</strong> er
        snittet av plasseringspoeng (seier = 100, sist = 0, justert for antall
        spillere i kampen), trukket mot 50 for spillere med få kamper.{" "}
        <strong className="font-medium text-foreground">Seire</strong> viser
        seire / kamper, og hvor mange seire man kunne ventet på ren flaks.{" "}
        <strong className="font-medium text-foreground">Snitt</strong> er
        snittsum per kamp (lavest er best). Ved lik poengsum teller flest seire,
        så lavest snitt.
      </p>
    </div>
  )
}
