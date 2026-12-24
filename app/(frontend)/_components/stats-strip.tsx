import type { ReactNode } from "react"

type Stat = { label: string; value: ReactNode; hint?: string }

export default function StatsStrip({ stats }: { stats: Stat[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="rounded-2xl border bg-card p-5 shadow-sm"
        >
          <div className="bg-gradient-to-r from-emerald-500 to-teal-400 bg-clip-text text-4xl font-extrabold tracking-tight text-transparent md:text-5xl">
            {stat.value}
          </div>
          <div className="mt-1 text-sm font-medium">{stat.label}</div>
          {stat.hint && (
            <div className="truncate text-xs text-muted-foreground">
              {stat.hint}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
