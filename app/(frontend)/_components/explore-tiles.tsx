import { BookOpen, Club, ListOrdered, TrophyIcon, Users } from "lucide-react"
import Link from "next/link"

const TILES = [
  {
    href: "/players",
    icon: Users,
    title: "Spillere",
    text: "Statistikk og utvikling",
  },
  {
    href: "/matches",
    icon: Club,
    title: "Spill",
    text: "Alle spill og resultater",
  },
  {
    href: "/leaderboard",
    icon: ListOrdered,
    title: "Resultatliste",
    text: "Ranking, år for år",
  },
  {
    href: "/tournaments",
    icon: TrophyIcon,
    title: "Turneringer",
    text: "Cuper og mesterskap",
  },
  {
    href: "/regler",
    icon: BookOpen,
    title: "Regler",
    text: "Spillet og poengene",
  },
]

export default function ExploreTiles() {
  return (
    <section className="grid grid-cols-2 gap-3 lg:grid-cols-5">
      {TILES.map(({ href, icon: Icon, title, text }) => (
        <Link
          key={href}
          href={href}
          className="group flex items-center gap-3 rounded-xl border bg-card p-4 transition-colors hover:border-foreground/30"
        >
          <Icon className="size-5 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground" />
          <span className="min-w-0">
            <span className="block text-sm font-medium">{title}</span>
            <span className="block truncate text-xs text-muted-foreground">
              {text}
            </span>
          </span>
        </Link>
      ))}
    </section>
  )
}
