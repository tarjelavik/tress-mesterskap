import { PageHeaderSkeleton, PageShell } from "@/components/page"
import {
  LeaderboardTableSkeleton,
  YearNavSkeleton,
} from "./_components/leaderboard-skeleton"

export default function loading() {
  return (
    <PageShell>
      <PageHeaderSkeleton wrapsOnPhone />
      <YearNavSkeleton />
      <LeaderboardTableSkeleton />
    </PageShell>
  )
}
