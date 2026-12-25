import { defineQuery } from "next-sanity"
import { type MatchFilters, PAGE_SIZE } from "./matchFilters"
import { sanityFetch } from "./sanity.client"

const matchFields = `
  _id,
  _type,
  name,
  gameStart,
  results[]{
    player->{_id, name, mainRepresentation},
    isWinner,
    score
  },
  description,
  mainRepresentation
`

const tournamentFields = `
  _id,
  name,
  gameStart,
  "matches": *[_type in ['match', 'cup'] && references(^._id)]| order(gameStart asc) {
    ${matchFields}
  },
  description,
  mainRepresentation
`

const playerFields = `
  _id,
  name,
  description,
  mainRepresentation,
  "games": *[_type=='match' && references(^._id)]| order(gameStart asc) {
    _id,
    name,
    gameStart,
    results[]{
      player, 
      isWinner,
      score
    }
  }
`

export const PLAYER_QUERY = defineQuery(`
*[_type == "player" && _id == $id]{
  ${playerFields}
}`)

export const PLAYERS_QUERY = defineQuery(`
*[_type == "player"] | order(name asc){
  _id,
  name,
  mainRepresentation,
  "games": count(*[_type=='match' && references(^._id)])
}`)

/**
 * One page of matches plus the total, for the filterable matches list. Every
 * filter is optional: `null` (or an empty array) means "don't filter on this".
 */
const matchesPageQuery = (direction: "asc" | "desc") => `{
  "total": count(*[_type == "match" && gameStart < $now
    && ($yearStart == null || (gameStart >= $yearStart && gameStart < $yearEnd))
    && count(results[player._ref in $players]) >= count($players)
    && ($winner == null || count(results[isWinner == true && player._ref == $winner]) > 0)
    && ($tournament == null || $tournament in partOf[]._ref)]),
  "items": *[_type == "match" && gameStart < $now
    && ($yearStart == null || (gameStart >= $yearStart && gameStart < $yearEnd))
    && count(results[player._ref in $players]) >= count($players)
    && ($winner == null || count(results[isWinner == true && player._ref == $winner]) > 0)
    && ($tournament == null || $tournament in partOf[]._ref)]
    | order(gameStart ${direction}) [$from...$to] {
    ${matchFields}
  }
}`

export const MATCHES_PAGE_QUERY = defineQuery(matchesPageQuery("desc"))
export const MATCHES_PAGE_OLDEST_QUERY = defineQuery(matchesPageQuery("asc"))

export const PLAYERS_BY_YEAR_QUERY =
  defineQuery(`*[_type == "player"] | order(name desc){
  _id,
  name,
  mainRepresentation,
  "games": *[_type=='match' && (gameStart >= $yearStart && gameStart < $yearEnd) && references(^._id)]| order(gameStart asc) {
    _id,
    name,
    gameStart,
    results[] {
      player, 
      isWinner,
      score
    }
  }
}`)

type Preview = { token?: string }

export const MATCH_QUERY = defineQuery(`
*[_type in ["match", "cup"] && _id == $id]{
  ${matchFields}
}`)

/** One match with the tournaments it belongs to and the games before and after it. */
export const MATCH_DETAIL_QUERY = defineQuery(`
*[_type in ["match", "cup"] && _id == $id]{
  ${matchFields},
  "tournaments": partOf[]->{_id, name},
  "previous": *[_type == "match" && gameStart < ^.gameStart] | order(gameStart desc)[0]{_id, name, gameStart},
  "next": *[_type == "match" && gameStart > ^.gameStart && gameStart < $now] | order(gameStart asc)[0]{_id, name, gameStart}
}`)

export const TOURNAMENT_QUERY = defineQuery(`
*[_type == "tournament" && _id == $id]{
  ${tournamentFields}
}`)

export const MATCHES_FOR_HOME_QUERY = defineQuery(`
*[_type == "match"] | order(gameStart desc) [0...5] {
  ${matchFields}
}`)

export const ALL_MATCHES_QUERY = defineQuery(`
*[_type == "match"] | order(gameStart desc){
  ${matchFields}
}`)

/**
 * Matches that are being played right now: unpublished drafts that were started
 * recently. Older drafts are abandoned matches or corrections to old results.
 */
export const LIVE_MATCHES_QUERY = defineQuery(`
*[_type == "match" && _id in path("drafts.**") && gameStart > $since] | order(gameStart desc) {
  ${matchFields}
}`)

export const ALL_TOURNAMENTS_QUERY = defineQuery(`
*[_type == "tournament"] | order(end desc){
  ${tournamentFields}
}`)

export const LEADERBOARD_QUERY = defineQuery(`
*[_type == "player"] | order(name desc){
  _id,
  name,
  mainRepresentation,
  "games": *[_type=='match' && references(^._id)] {
    _id,
    name,
    gameStart,
    results[]{
      player,
      isWinner,
      score
    }
  }
}`)

export const PLAYERS_BY_TOURNAMENT_QUERY = defineQuery(`
*[_type == "player"] | order(name desc){
  _id,
  name,
  mainRepresentation,
  "games": *[_type in ['match'] && references(^._id) && references($id)]| order(gameStart asc) {
    _id,
    name,
    gameStart,
    results[]{
      player,
      isWinner,
      score
    }
  }
}`)

export const TOURNAMENT_OPTIONS_QUERY = defineQuery(`
*[_type == "tournament"] | order(gameStart desc){ _id, name }`)

export const HOME_STATS_QUERY = defineQuery(`{
  "matches": count(*[_type == "match"]),
  "players": count(*[_type == "player" && count(*[_type == "match" && references(^._id)]) > 0]),
  "tournaments": count(*[_type == "tournament"]),
  "firstGame": *[_type == "match" && defined(gameStart)] | order(gameStart asc)[0].gameStart
}`)

export const MATCH_YEARS_QUERY = defineQuery(`
*[_type == "match"]{
  gameStart
}`)

export function getPlayer(id: string, preview?: Preview) {
  return sanityFetch({
    query: PLAYER_QUERY,
    params: { id },
    tags: [`player:${id}`, "player", "match"],
    preview,
  })
}

export function getMatchesPage(filters: MatchFilters, preview?: Preview) {
  const from = (filters.page - 1) * PAGE_SIZE
  return sanityFetch({
    query:
      filters.sort === "oldest"
        ? MATCHES_PAGE_OLDEST_QUERY
        : MATCHES_PAGE_QUERY,
    params: {
      // Rounded to the hour so the fetch can be cached.
      now: `${new Date().toISOString().slice(0, 13)}:00:00Z`,
      yearStart: filters.year ? `${filters.year}-01-01T00:00:00Z` : null,
      yearEnd: filters.year
        ? `${Number(filters.year) + 1}-01-01T00:00:00Z`
        : null,
      players: filters.players,
      winner: filters.winner,
      tournament: filters.tournament,
      from,
      to: from + PAGE_SIZE,
    },
    tags: ["match", "player"],
    preview,
  })
}

export function getMatchDetail(id: string, preview?: Preview) {
  return sanityFetch({
    query: MATCH_DETAIL_QUERY,
    params: { id, now: `${new Date().toISOString().slice(0, 13)}:00:00Z` },
    tags: [`match:${id}`, "match", "cup", "player", "tournament"],
    preview,
  })
}

export function getMatch(id: string, preview?: Preview) {
  return sanityFetch({
    query: MATCH_QUERY,
    params: { id },
    tags: [`match:${id}`, "match", "cup", "player"],
    preview,
  })
}

export function getTournament(id: string, preview?: Preview) {
  return sanityFetch({
    query: TOURNAMENT_QUERY,
    params: { id },
    tags: [`tournament:${id}`, "tournament", "match", "cup", "player"],
    preview,
  })
}

export function getHomeStats(preview?: Preview) {
  return sanityFetch({
    query: HOME_STATS_QUERY,
    tags: ["match", "player", "tournament"],
    preview,
  })
}

export function getAllMatchesForHome(preview?: Preview) {
  return sanityFetch({
    query: MATCHES_FOR_HOME_QUERY,
    tags: ["match", "player"],
    preview,
  })
}

export function getAllMatches(preview?: Preview) {
  return sanityFetch({
    query: ALL_MATCHES_QUERY,
    tags: ["match", "player"],
    preview,
  })
}

export function getAllTournaments(preview?: Preview) {
  return sanityFetch({
    query: ALL_TOURNAMENTS_QUERY,
    tags: ["tournament", "match", "cup", "player"],
    preview,
  })
}

export function getAllPlayers(preview?: Preview) {
  return sanityFetch({
    query: PLAYERS_QUERY,
    tags: ["player"],
    preview,
  })
}

export function getAllLeaderboard(preview?: Preview) {
  return sanityFetch({
    query: LEADERBOARD_QUERY,
    tags: ["player", "match"],
    preview,
  })
}

export function getAllPlayersByYear(year: string | number, preview?: Preview) {
  const yearStart = new Date(Number(year), 0, 1)
  const yearEnd = new Date(Number(year) + 1, 0, 1)
  return sanityFetch({
    query: PLAYERS_BY_YEAR_QUERY,
    params: { yearStart, yearEnd },
    tags: ["player", "match"],
    preview,
  })
}

export function getAllPlayersByTournament(id: string, preview?: Preview) {
  return sanityFetch({
    query: PLAYERS_BY_TOURNAMENT_QUERY,
    params: { id },
    tags: ["player", "match", "tournament"],
    preview,
  })
}

export function getTournamentOptions(preview?: Preview) {
  return sanityFetch({
    query: TOURNAMENT_OPTIONS_QUERY,
    tags: ["tournament"],
    preview,
  })
}

export async function getMatchesByYear(preview?: Preview) {
  const matches = await sanityFetch({
    query: MATCH_YEARS_QUERY,
    tags: ["match"],
    preview,
  })

  const years = new Set<string>()
  for (const match of matches) {
    if (match.gameStart) {
      years.add(new Date(match.gameStart).getFullYear().toString())
    }
  }

  return [...years].sort()
}
