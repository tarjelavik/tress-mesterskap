import { compareLeaderboard, getPlayerRating } from "./rating.ts"

type ResultLike = {
  player?: { _ref?: string | null } | null
  score?: readonly number[] | null
}

type GameLike = {
  _id?: string
  name?: string | null
  gameStart?: string | null
  results?: readonly ResultLike[] | null
}

export type HomePlayer = {
  _id: string
  name: string | null
  mainRepresentation?: unknown
  games: readonly GameLike[]
}

const sumOf = (values: readonly number[]) =>
  values.reduce((sum, value) => sum + value, 0)

const yearOf = (game: GameLike) =>
  game.gameStart ? Number(game.gameStart.slice(0, 4)) : null

/** The most recent year anybody played in, or null if there are no games. */
export function latestYear(players: readonly HomePlayer[]): number | null {
  let latest: number | null = null
  for (const player of players) {
    for (const game of player.games) {
      const year = yearOf(game)
      if (year !== null && (latest === null || year > latest)) latest = year
    }
  }
  return latest
}

export type Standing<P extends HomePlayer> = {
  player: P
  rating: number
  wins: number
  played: number
  average: number
}

/** The best players of one year, ordered like the leaderboard. */
export function yearStandings<P extends HomePlayer>(
  players: readonly P[],
  year: number,
  limit = 3,
): Standing<P>[] {
  const standings: (Standing<P> & {
    name: string | null
    provisional: boolean
  })[] = []

  for (const player of players) {
    const games = player.games.filter((game) => yearOf(game) === year)
    if (games.length === 0) continue
    const rating = getPlayerRating(player._id, games)
    if (rating.games === 0) continue

    const totals = games.flatMap((game) => {
      const own = game.results?.find((r) => r.player?._ref === player._id)
      return own?.score?.length ? [sumOf(own.score)] : []
    })
    standings.push({
      player,
      name: player.name,
      rating: rating.rating,
      wins: rating.wins,
      played: rating.games,
      provisional: rating.provisional,
      average: totals.length ? sumOf(totals) / totals.length : 0,
    })
  }

  return standings.sort(compareLeaderboard).slice(0, limit)
}

export type BestGame<P extends HomePlayer> = {
  total: number
  player: P
  gameName: string | null
  gameStart: string | null
}

/**
 * The lowest total ever recorded in a complete game (all rounds scored, total above
 * zero) with at least three players, so a half-entered or two-player game doesn't count.
 */
export function bestGameEver<P extends HomePlayer>(
  players: readonly P[],
  rounds = 5,
): BestGame<P> | null {
  let best: BestGame<P> | null = null
  for (const player of players) {
    for (const game of player.games) {
      if ((game.results?.length ?? 0) < 3) continue
      const own = game.results?.find((r) => r.player?._ref === player._id)
      if (!own?.score || own.score.length < rounds) continue
      const total = sumOf(own.score)
      // An all-zero game is an unscored one, not a perfect game.
      if (total <= 0) continue
      if (!best || total < best.total) {
        best = {
          total,
          player,
          gameName: game.name ?? null,
          gameStart: game.gameStart ?? null,
        }
      }
    }
  }
  return best
}
