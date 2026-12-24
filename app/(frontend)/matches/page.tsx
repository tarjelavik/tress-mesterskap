import { draftMode } from "next/headers"
import { PageHeader, PageShell } from "@/components/page"
import {
  getAllPlayers,
  getMatchesByYear,
  getMatchesPage,
  getTournamentOptions,
} from "@/lib/api"
import { parseMatchFilters, totalPages } from "@/lib/matchFilters"
import { MatchFilterBar } from "./_components/match-filters"
import { MatchPagination } from "./_components/match-pagination"
import { Matches } from "./_components/matches"

export default async function MatchesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const { isEnabled } = await draftMode()
  const preview = isEnabled
    ? { token: process.env.SANITY_API_READ_TOKEN }
    : undefined

  let filters = parseMatchFilters(await searchParams)
  const [years, players, tournaments] = await Promise.all([
    getMatchesByYear(preview),
    getAllPlayers(preview),
    getTournamentOptions(preview),
  ])
  let { items, total } = await getMatchesPage(filters, preview)

  // A stale link can point past the last page: show the last one instead.
  const pages = totalPages(total)
  if (filters.page > pages) {
    filters = { ...filters, page: pages }
    ;({ items, total } = await getMatchesPage(filters, preview))
  }

  return (
    <PageShell>
      <PageHeader
        title="Spill"
        description="Alle registrerte spill. Filtrer på år, turnering og spillere."
      />
      <div className="space-y-4">
        <MatchFilterBar
          filters={filters}
          years={[...years].reverse()}
          players={players}
          tournaments={tournaments}
          total={total}
        />
        <Matches matches={items} />
        <MatchPagination filters={filters} pages={pages} />
      </div>
    </PageShell>
  )
}
