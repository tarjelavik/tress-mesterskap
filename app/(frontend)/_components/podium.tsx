import Link from "next/link"
import { cn } from "@/components/lib/utils"
import type { HomePlayer, Standing } from "@/lib/home"
import { formatRating } from "@/lib/rating"
import PlayerPhoto from "./player-photo"

export default function Podium({
  standings,
  year,
  showLink = true,
}: {
  standings: Standing<HomePlayer>[]
  year: number
  showLink?: boolean
}) {
  if (standings.length === 0) return null

  return (
    <section className="space-y-4">
      <div className="flex items-baseline justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">
            Årets spillere
          </h2>
          <p className="text-sm text-muted-foreground">
            Topp tre i {year}, rangert etter poeng
          </p>
        </div>
        {showLink && (
          <Link
            href={`/leaderboard/${year}`}
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            Hele listen →
          </Link>
        )}
      </div>

      <ol className="grid gap-3 sm:grid-cols-3">
        {standings.map((standing, index) => {
          const first = index === 0
          return (
            <li key={standing.player._id}>
              <Link
                href={`/players/${standing.player._id}`}
                className={cn(
                  "flex h-full items-center gap-4 rounded-xl border bg-card p-5 transition-colors hover:border-foreground/30",
                  first &&
                    "border-t-2 border-t-emerald-700 dark:border-t-emerald-500",
                )}
              >
                <span className="w-6 shrink-0 text-center text-3xl font-light text-muted-foreground/60 tabular-nums">
                  {index + 1}
                </span>
                <PlayerPhoto
                  name={standing.player.name}
                  image={
                    standing.player.mainRepresentation as Parameters<
                      typeof PlayerPhoto
                    >[0]["image"]
                  }
                  size={56}
                />
                <div className="min-w-0 flex-1">
                  <div className="line-clamp-2 font-medium leading-snug">
                    {standing.player.name}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {standing.wins} {standing.wins === 1 ? "seier" : "seire"} ·{" "}
                    {standing.played} kamper
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-semibold tracking-tight tabular-nums">
                    {formatRating(standing.rating)}
                  </div>
                  <div className="text-xs text-muted-foreground">poeng</div>
                </div>
              </Link>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
