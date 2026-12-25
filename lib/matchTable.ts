export const MATCH_ROUNDS = 5

type RowInput = {
  score?: readonly number[] | null
}

export type RankedRow<T extends RowInput> = {
  result: T
  /** One score per round, padded with zeros. */
  scores: number[]
  total: number
  /** 1 for the lowest total. Tied players share the average of the places they span. */
  placement: number
}

const sumOf = (values: readonly number[]) =>
  values.reduce((sum, value) => sum + value, 0)

/**
 * Rows for a match table, best total first. Lowest total wins in Tress.
 * Rows with the same total keep the order they were entered in.
 */
export function rankRows<T extends RowInput>(
  results: readonly T[],
): RankedRow<T>[] {
  const rows = results.map((result) => {
    const scores = Array.from(
      { length: MATCH_ROUNDS },
      (_, round) => result.score?.[round] ?? 0,
    )
    return { result, scores, total: sumOf(scores) }
  })

  return rows
    .map((row) => {
      const better = rows.filter((other) => other.total < row.total).length
      const tied = rows.filter((other) => other.total === row.total).length
      return { ...row, placement: better + (tied + 1) / 2 }
    })
    .sort((a, b) => a.total - b.total)
}

/** The lowest score in each round. Null for a round where everybody scored the same. */
export function bestScorePerRound(
  rows: readonly { scores: readonly number[] }[],
): (number | null)[] {
  return Array.from({ length: MATCH_ROUNDS }, (_, round) => {
    const values = rows.map((row) => row.scores[round])
    const best = Math.min(...values)
    return values.every((value) => value === best) ? null : best
  })
}

/**
 * The player(s) with the lowest score in each round, as indexes into `rows`.
 * Everybody wins a round where all scores are equal, so that gives an empty list.
 */
export function roundWinners(
  rows: readonly { scores: readonly number[] }[],
): number[][] {
  const best = bestScorePerRound(rows)
  return best.map((value, round) =>
    value === null
      ? []
      : rows.flatMap((row, index) =>
          row.scores[round] === value ? [index] : [],
        ),
  )
}

/** Running total after each round: [10, 5, 0] becomes [10, 15, 15]. */
export function cumulativeScores(scores: readonly number[]): number[] {
  let total = 0
  return scores.map((score) => {
    total += score
    return total
  })
}
