import { Crown } from "lucide-react"
import Link from "next/link"
import { cn } from "@/components/lib/utils"
import type { HomePlayer, Standing } from "@/lib/home"
import { formatRating } from "@/lib/rating"
import PlayerPhoto from "./player-photo"

const PLACES = [
  {
    ring: "ring-amber-400",
    badge: "bg-amber-400 text-amber-950",
    glow: "from-amber-400/25",
    photo: 112,
  },
  {
    ring: "ring-slate-300 dark:ring-slate-400",
    badge: "bg-slate-300 text-slate-900",
    glow: "from-slate-400/20",
    photo: 88,
  },
  {
    ring: "ring-orange-400",
    badge: "bg-orange-400 text-orange-950",
    glow: "from-orange-400/20",
    photo: 88,
  },
]

export default function Podium({
  standings,
  year,
}: {
  standings: Standing<HomePlayer>[]
  year: number
}) {
  if (standings.length === 0) return null

  return (
    <section className="space-y-4">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Årets spillere</h2>
          <p className="text-sm text-muted-foreground">
            Topp tre i {year}, rangert etter poeng
          </p>
        </div>
        <Link
          href={`/leaderboard/${year}`}
          className="text-sm font-medium text-emerald-600 hover:underline dark:text-emerald-400"
        >
          Hele listen →
        </Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-3 sm:items-end">
        {standings.map((standing, index) => {
          const place = PLACES[index]
          const first = index === 0
          return (
            <Link
              key={standing.player._id}
              href={`/players/${standing.player._id}`}
              // On a wide screen the winner goes in the middle and stands tallest.
              className={cn(
                "group relative flex items-center gap-4 overflow-hidden rounded-2xl border bg-gradient-to-b to-card p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg sm:flex-col sm:text-center",
                place.glow,
                first ? "sm:order-2 sm:pt-8 sm:pb-8" : "",
                index === 1 && "sm:order-1",
                index === 2 && "sm:order-3",
              )}
            >
              {first && (
                <Crown className="absolute top-3 right-3 size-6 text-amber-400 sm:static sm:size-7" />
              )}
              <div className="relative">
                <PlayerPhoto
                  name={standing.player.name}
                  image={
                    standing.player.mainRepresentation as Parameters<
                      typeof PlayerPhoto
                    >[0]["image"]
                  }
                  size={place.photo}
                  className={cn("ring-4", place.ring)}
                />
                <span
                  className={cn(
                    "absolute -right-1 -bottom-1 flex size-8 items-center justify-center rounded-full text-sm font-extrabold shadow",
                    place.badge,
                  )}
                >
                  {index + 1}
                </span>
              </div>
              <div className="min-w-0 space-y-1">
                <div className="truncate text-lg font-bold">
                  {standing.player.name}
                </div>
                <div className="text-3xl font-extrabold tracking-tight">
                  {formatRating(standing.rating)}
                  <span className="ml-1 text-sm font-medium text-muted-foreground">
                    poeng
                  </span>
                </div>
                <div className="text-xs text-muted-foreground">
                  {standing.wins} {standing.wins === 1 ? "seier" : "seire"} på{" "}
                  {standing.played} kamper
                </div>
              </div>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
