import { Club, ListOrdered, TrophyIcon, Users } from "lucide-react"
import Link from "next/link"

const TILES = [
  {
    href: "/players",
    icon: Users,
    title: "Spillere",
    text: "Statistikk og utvikling",
    color: "bg-sky-500/15 text-sky-600 dark:text-sky-400",
  },
  {
    href: "/matches",
    icon: Club,
    title: "Spill",
    text: "Alle spill og resultater",
    color: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  },
  {
    href: "/leaderboard",
    icon: ListOrdered,
    title: "Resultatliste",
    text: "Ranking, år for år",
    color: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
  },
  {
    href: "/tournaments",
    icon: TrophyIcon,
    title: "Turneringer",
    text: "Cuper og mesterskap",
    color: "bg-rose-500/15 text-rose-600 dark:text-rose-400",
  },
]

export default function ExploreTiles() {
  return (
    <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {TILES.map(({ href, icon: Icon, title, text, color }) => (
        <Link
          key={href}
          href={href}
          className="group flex items-center gap-4 rounded-2xl border bg-card p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg"
        >
          <span
            className={`flex size-12 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-110 ${color}`}
          >
            <Icon className="size-6" />
          </span>
          <span className="min-w-0">
            <span className="block font-semibold">{title}</span>
            <span className="block truncate text-xs text-muted-foreground">
              {text}
            </span>
          </span>
        </Link>
      ))}
    </section>
  )
}
