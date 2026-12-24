import { PageHeaderSkeleton, PageShell } from "@/components/page"
import { MatchCardsSkeleton } from "../../matches/_components/matches-skeleton"

export default function loading() {
  return (
    <PageShell>
      <PageHeaderSkeleton />
      <MatchCardsSkeleton />
    </PageShell>
  )
}
