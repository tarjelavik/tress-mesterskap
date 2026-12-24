/**
 * Leaderboard rating for Tress.
 *
 * Every game gives each player a *placement point* between 0 and 1, based on how
 * they finished compared to the others in that game (lowest total wins):
 *
 *   points = (players - placement) / (players - 1)
 *
 * so winning gives 1, finishing last gives 0 and the middle of the pack gives 0.5,
 * whether the game had 3 players or 8. Ties share the average of the places they
 * span.
 *
 * The rating is the average of those points, scaled to 0-100 and pulled towards 50
 * by a few "average" games, so a player with one lucky win does not top the list
 * over someone with a long, strong record.
 *
 * Why this and not wins / games: a win in a 3-player game is easier than a win in an
 * 8-player game, and a win rate ignores how close to winning you were. In a backtest
 * on the match history (predicting each game from the earlier ones) placement points
 * ranked players better than win rate, and about as well as average total score.
 */

/** How many average (50 point) games a player starts out with. */
export const RATING_PRIOR_GAMES = 5

/** Below this many games a rating is flagged as provisional. */
export const PROVISIONAL_GAMES = 3

type ResultLike = {
  player?: { _ref?: string | null } | null
  score?: readonly number[] | null
}

export type GameLike = {
  results?: readonly ResultLike[] | null
}

export type PlayerGameOutcome = {
  placement: number
  players: number
  /** 0-1: 1 for a win, 0 for last place. */
  points: number
  /** True for the lowest total. Tied players are all winners. */
  won: boolean
}

export type PlayerRating = {
  games: number
  wins: number
  /** Wins a player would get on average by luck alone: the sum of 1 / players. */
  expectedWins: number
  /** Average placement points, 0-1. */
  averagePoints: number
  /** Shrunk average placement points, 0-100. This is the number to sort by. */
  rating: number
  provisional: boolean
}

const sumOf = (values: readonly number[]) =>
  values.reduce((sum, value) => sum + value, 0)

/**
 * How each player finished in one game, keyed by player id. Returns an empty map
 * when fewer than two players have a result, since nobody can be ranked then.
 */
export function gameOutcomes(game: GameLike): Map<string, PlayerGameOutcome> {
  const totals = new Map<string, number>()
  for (const result of game.results ?? []) {
    const id = result.player?._ref
    if (id) totals.set(id, sumOf(result.score ?? []))
  }

  const outcomes = new Map<string, PlayerGameOutcome>()
  const players = totals.size
  if (players < 2) return outcomes

  const values = [...totals.values()]
  const best = Math.min(...values)

  for (const [id, total] of totals) {
    const better = values.filter((value) => value < total).length
    const tied = values.filter((value) => value === total).length
    // Average of the places the tied group spans, counting from 1.
    const placement = better + (tied + 1) / 2
    outcomes.set(id, {
      placement,
      players,
      points: (players - placement) / (players - 1),
      won: total === best,
    })
  }

  return outcomes
}

export function getPlayerRating(
  playerId: string,
  games: readonly GameLike[],
): PlayerRating {
  let played = 0
  let wins = 0
  let expectedWins = 0
  let points = 0

  for (const game of games) {
    const outcome = gameOutcomes(game).get(playerId)
    if (!outcome) continue
    played += 1
    points += outcome.points
    expectedWins += 1 / outcome.players
    if (outcome.won) wins += 1
  }

  const rating =
    (100 * (points + RATING_PRIOR_GAMES * 0.5)) / (played + RATING_PRIOR_GAMES)

  return {
    games: played,
    wins,
    expectedWins,
    averagePoints: played ? points / played : 0,
    rating,
    provisional: played < PROVISIONAL_GAMES,
  }
}

/** Expected wins with a Norwegian decimal comma, e.g. "30,6". */
export const formatExpectedWins = (value: number) =>
  value.toFixed(1).replace(".", ",")

/** A rating as shown on the site: one decimal and a Norwegian comma, e.g. "56,3". */
export const formatRating = (rating: number) =>
  (Math.round(rating * 10) / 10).toFixed(1).replace(".", ",")

type Rankable = {
  name?: string | null
  rating: number
  provisional: boolean
  wins: number
  played: number
  average: number
}

/**
 * Leaderboard order. Players with very few games come last. Ratings are compared
 * as shown (one decimal), so two players who look level are separated by, in turn:
 * more wins, a lower average total, more games played, then name.
 */
export function compareLeaderboard(a: Rankable, b: Rankable): number {
  const shown = (row: Rankable) => Math.round(row.rating * 10)
  return (
    Number(a.provisional) - Number(b.provisional) ||
    shown(b) - shown(a) ||
    b.wins - a.wins ||
    a.average - b.average ||
    b.played - a.played ||
    (a.name ?? "").localeCompare(b.name ?? "", "nb")
  )
}
