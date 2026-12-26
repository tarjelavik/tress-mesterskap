/**
 * Numbers for the player page, derived from the games a player took part in.
 * Every game carries the results of all players in it, so the player can be
 * compared with the opponents they actually faced.
 */

export const ROUND_NAMES = [
  "To tress",
  "En av hver",
  "Tre tress",
  "To serier",
  "Sisten",
] as const

type ResultLike = {
  player?: { _ref?: string | null } | null
  score?: readonly number[] | null
}

export type StatsGame = {
  _id?: string
  name?: string | null
  gameStart?: string | null
  results?: readonly ResultLike[] | null
}

const sumOf = (values: readonly number[]) =>
  values.reduce((sum, value) => sum + value, 0)

const mean = (values: readonly number[]) =>
  values.length ? sumOf(values) / values.length : 0

export type RoundAverages = {
  /** Number of games the averages are based on. */
  games: number
  /** The player's average score per round (lower is better). */
  player: number[]
  /** The average score of the opponents in the same games, per round. */
  field: number[]
}

/**
 * Average score per round for the player and for their opponents in the same games.
 * Only games where the player and at least one opponent have scores are counted.
 */
export function getRoundAverages(
  playerId: string,
  games: readonly StatsGame[],
  rounds = ROUND_NAMES.length,
): RoundAverages {
  const playerScores: number[][] = Array.from({ length: rounds }, () => [])
  const fieldScores: number[][] = Array.from({ length: rounds }, () => [])
  let counted = 0

  for (const game of games) {
    const results = (game.results ?? []).filter((r) => r.player?._ref)
    const own = results.find((r) => r.player?._ref === playerId)
    const others = results.filter((r) => r.player?._ref !== playerId)
    if (!own?.score || others.length === 0) continue

    counted += 1
    for (let round = 0; round < rounds; round++) {
      playerScores[round].push(own.score[round] ?? 0)
      for (const other of others) {
        fieldScores[round].push(other.score?.[round] ?? 0)
      }
    }
  }

  return {
    games: counted,
    player: playerScores.map(mean),
    field: fieldScores.map(mean),
  }
}

export type GameTotal = {
  total: number
  name: string | null
  gameStart: string | null
}

/** The player's lowest and highest game total. Null when they have no games. */
export function getBestAndWorstGame(
  playerId: string,
  games: readonly StatsGame[],
): { best: GameTotal; worst: GameTotal } | null {
  const totals: GameTotal[] = []
  for (const game of games) {
    const own = game.results?.find((r) => r.player?._ref === playerId)
    if (!own?.score?.length) continue
    totals.push({
      total: sumOf(own.score),
      name: game.name ?? null,
      gameStart: game.gameStart ?? null,
    })
  }
  if (totals.length === 0) return null

  const byTotal = [...totals].sort((a, b) => a.total - b.total)
  return { best: byTotal[0], worst: byTotal[byTotal.length - 1] }
}

/**
 * The round where the player does best and worst compared with their opponents.
 * A negative difference means a lower (better) score than the field.
 */
export function getRoundStrengths({ player, field }: RoundAverages) {
  const differences = player.map((value, round) => ({
    round,
    name: ROUND_NAMES[round] ?? `Runde ${round + 1}`,
    difference: value - field[round],
  }))
  if (differences.length === 0) return null

  const sorted = [...differences].sort((a, b) => a.difference - b.difference)
  return { strongest: sorted[0], weakest: sorted[sorted.length - 1] }
}

export type GamePoint = {
  id: string
  name: string | null
  gameStart: string | null
  total: number
  /** 1 = best. Players on the same total share a placement. */
  placement: number
  players: number
  isWinner: boolean
}

export type GamePointWithAverages = GamePoint & {
  /** Average total over the last `window` games, this one included. */
  recentAverage: number
  /** Average total over all games shown up to and including this one. */
  careerAverage: number
}

export const RECENT_WINDOWS = [5, 10, 20] as const
export const DEFAULT_RECENT_WINDOW = 10

/**
 * One point per game the player took part in, in the order of `games` (oldest
 * first). Games where the player has no score are skipped.
 */
export function getGameSeries(
  playerId: string,
  games: readonly StatsGame[],
): GamePoint[] {
  const points: GamePoint[] = []

  for (const game of games) {
    const results = (game.results ?? []).filter((r) => r.player?._ref)
    const own = results.find((r) => r.player?._ref === playerId)
    if (!own?.score?.length) continue

    const total = sumOf(own.score)
    const scored = results.filter((r) => r.score?.length)
    const placement =
      1 + scored.filter((r) => sumOf(r.score ?? []) < total).length

    points.push({
      id: game._id ?? `${points.length}`,
      name: game.name ?? null,
      gameStart: game.gameStart ?? null,
      total,
      placement,
      players: scored.length,
      isWinner: placement === 1 && scored.length > 1,
    })
  }
  return points
}

/** The years the points span, oldest first. */
export const getSeriesYears = (points: readonly GamePoint[]): string[] => [
  ...new Set(
    points.flatMap((point) =>
      point.gameStart ? [point.gameStart.slice(0, 4)] : [],
    ),
  ),
]

export const filterSeriesByYear = (
  points: readonly GamePoint[],
  year: string | null,
) =>
  year
    ? points.filter((point) => point.gameStart?.startsWith(year))
    : [...points]

/** Adds the running averages. Call it on the points that are actually shown. */
export function addRunningAverages(
  points: readonly GamePoint[],
  window = DEFAULT_RECENT_WINDOW,
): GamePointWithAverages[] {
  const totals: number[] = []
  return points.map((point) => {
    totals.push(point.total)
    return {
      ...point,
      recentAverage: mean(totals.slice(-window)),
      careerAverage: mean(totals),
    }
  })
}

/**
 * How often the player finished 1st, 2nd, 3rd and so on. The last bucket collects
 * everything from that place down, so with 6 buckets it reads "6th or worse".
 * Games with fewer than two scored players are left out, since nobody finished
 * ahead of or behind anyone.
 */
export function getPlacementCounts(
  points: readonly GamePoint[],
  buckets = 6,
): number[] {
  const counts = Array.from({ length: buckets }, () => 0)
  for (const point of points) {
    if (point.players < 2) continue
    counts[Math.min(point.placement, buckets) - 1] += 1
  }
  return counts
}

export type PerfectGame = {
  id: string
  name: string | null
  gameStart: string | null
  /** The totals of the other players, lowest first. */
  opponentTotals: number[]
}

/**
 * Games where the player scored zero in every round. A game only counts when
 * all rounds are entered and someone else scored, so a game nobody has filled in yet is not mistaken for
 * a perfect one. Newest first.
 */
export function getPerfectGames(
  playerId: string,
  games: readonly StatsGame[],
  rounds = ROUND_NAMES.length,
): PerfectGame[] {
  const perfect: PerfectGame[] = []

  for (const game of games) {
    const results = (game.results ?? []).filter((r) => r.player?._ref)
    const own = results.find((r) => r.player?._ref === playerId)
    if (!own?.score || own.score.length < rounds || sumOf(own.score) !== 0) {
      continue
    }
    const opponentTotals = results
      .filter((r) => r !== own && r.score?.length)
      .map((r) => sumOf(r.score ?? []))
      .sort((a, b) => a - b)
    if (!opponentTotals.some((total) => total > 0)) continue

    perfect.push({
      id: game._id ?? `${perfect.length}`,
      name: game.name ?? null,
      gameStart: game.gameStart ?? null,
      opponentTotals,
    })
  }

  return perfect.sort((a, b) =>
    (b.gameStart ?? "").localeCompare(a.gameStart ?? ""),
  )
}
