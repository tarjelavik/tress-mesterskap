export const PAGE_SIZE = 10

export type MatchSort = "newest" | "oldest"

export type MatchFilters = {
  year: string | null
  players: string[]
  winner: string | null
  tournament: string | null
  sort: MatchSort
  page: number
}

type RawParams = Record<string, string | string[] | undefined>

const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value

const many = (value: string | string[] | undefined) =>
  value === undefined ? [] : Array.isArray(value) ? value : [value]

/** Reads the match list filters from the URL, ignoring anything malformed. */
export function parseMatchFilters(params: RawParams): MatchFilters {
  const year = first(params.year)
  const winner = first(params.winner)
  const tournament = first(params.tournament)
  const page = Number.parseInt(first(params.page) ?? "1", 10)
  return {
    year: year && /^\d{4}$/.test(year) ? year : null,
    players: [...new Set(many(params.player).filter(Boolean))],
    winner: winner || null,
    tournament: tournament || null,
    sort: first(params.sort) === "oldest" ? "oldest" : "newest",
    page: Number.isFinite(page) && page > 0 ? page : 1,
  }
}

/** Serialises filters back to a query string, leaving out default values. */
export function matchFiltersToSearch(filters: MatchFilters): string {
  const search = new URLSearchParams()
  if (filters.year) search.set("year", filters.year)
  for (const player of filters.players) search.append("player", player)
  if (filters.winner) search.set("winner", filters.winner)
  if (filters.tournament) search.set("tournament", filters.tournament)
  if (filters.sort !== "newest") search.set("sort", filters.sort)
  if (filters.page > 1) search.set("page", String(filters.page))
  const text = search.toString()
  return text ? `?${text}` : ""
}

export const hasActiveFilters = (filters: MatchFilters) =>
  filters.year !== null ||
  filters.players.length > 0 ||
  filters.winner !== null ||
  filters.tournament !== null ||
  filters.sort !== "newest"

export const totalPages = (total: number) =>
  Math.max(1, Math.ceil(total / PAGE_SIZE))

/** Page numbers to show, with `null` marking a gap: 1 … 4 5 6 … 12. */
export function pageWindow(current: number, total: number): (number | null)[] {
  const wanted = new Set(
    [1, total, current - 1, current, current + 1].filter(
      (page) => page >= 1 && page <= total,
    ),
  )
  const pages = [...wanted].sort((a, b) => a - b)
  const result: (number | null)[] = []
  for (const [index, page] of pages.entries()) {
    const previous = pages[index - 1]
    if (previous !== undefined && page - previous > 1) {
      result.push(page - previous === 2 ? previous + 1 : null)
    }
    result.push(page)
  }
  return result
}
