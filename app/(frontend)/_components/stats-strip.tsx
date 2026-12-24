import type { ReactNode } from "react"

type Stat = { label: string; value: ReactNode; hint?: string }

/** Plain figures separated by hairlines, like a scoreboard footer. */
export default function StatsStrip({ stats }: { stats: Stat[] }) {
  return (
    <dl className="grid grid-cols-2 divide-x divide-y border-y lg:grid-cols-4 lg:divide-y-0 [&>*:nth-child(odd)]:border-l-0 [&>*:nth-child(3)]:border-l-0 lg:[&>*:nth-child(3)]:border-l">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="px-4 py-5 md:px-6 [&:nth-child(odd)]:pl-0 lg:[&:nth-child(odd)]:pl-6 lg:[&:nth-child(1)]:pl-0"
        >
          <dd className="text-4xl font-semibold tracking-tight tabular-nums">
            {stat.value}
          </dd>
          <dt className="mt-1 text-xs font-medium tracking-wider text-muted-foreground uppercase">
            {stat.label}
          </dt>
          {stat.hint && (
            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              {stat.hint}
            </p>
          )}
        </div>
      ))}
    </dl>
  )
}
