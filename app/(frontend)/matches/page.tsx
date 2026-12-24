import { draftMode } from "next/headers"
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
    <div className="flex-col flex">
      <div className="flex-1 space-y-4 p-8 pt-0">
        <div className="flex items-center justify-between space-y-2">
          <h2 className="text-3xl font-bold tracking-tight">Spill</h2>
        </div>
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
    </div>
  )
}
