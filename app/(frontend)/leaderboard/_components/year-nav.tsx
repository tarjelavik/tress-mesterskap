import Link from "next/link"
import { cn } from "@/components/lib/utils"

/** "Alle år" and one pill per year; the active one is filled. */
export default function YearNav({
  years,
  active,
}: {
  years: string[]
  active: string | null
}) {
  const items = [
    { label: "Alle år", href: "/leaderboard", key: null },
    ...[...years].reverse().map((year) => ({
      label: year,
      href: `/leaderboard/${year}`,
      key: year,
    })),
  ]
  return (
    <nav aria-label="År" className="flex flex-wrap gap-2">
      {items.map((item) => (
        <Link
          key={item.label}
          href={item.href}
          aria-current={item.key === active ? "page" : undefined}
          className={cn(
            "rounded-full border px-3.5 py-1.5 text-sm transition-colors",
            item.key === active
              ? "border-foreground bg-foreground text-background"
              : "text-muted-foreground hover:border-foreground/40 hover:text-foreground",
          )}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  )
}
