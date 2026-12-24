export const ROUND_COUNT = 5

/** Names of the five rounds, in play order. */
export const ROUND_LABELS = [
  "To tress",
  "En av hver",
  "Tre tress",
  "To serier",
  "Sisten",
] as const

export type Entry = {
  playerId: string
  name: string
  imageUrl?: string
  /** One score per round. A round that has not been played yet is 0. */
  scores: number[]
  isWinner: boolean
}

/** A fresh score card: five rounds, all zero. */
export const emptyScores = () => Array.from({ length: ROUND_COUNT }, () => 0)

/** Pads or truncates stored scores to exactly one value per round. */
export function normalizeScores(scores: readonly number[] | null | undefined) {
  const result = emptyScores()
  scores?.slice(0, ROUND_COUNT).forEach((score, index) => {
    result[index] = Number.isFinite(score) ? score : 0
  })
  return result
}

export const total = (scores: readonly number[]) =>
  scores.reduce((sum, score) => sum + score, 0)

/**
 * Player ids with the lowest total. Lowest total wins in Tress, and tied
 * players are all returned so the scorer can pick the right one.
 */
export function lowestTotalWinners(entries: readonly Entry[]): string[] {
  if (entries.length === 0) return []
  const best = Math.min(...entries.map((entry) => total(entry.scores)))
  return entries
    .filter((entry) => total(entry.scores) === best)
    .map((entry) => entry.playerId)
}

/** Parses what a person typed in a score field. Anything invalid becomes 0. */
export function parseScoreInput(text: string) {
  const value = Number.parseInt(text.replace(/\D/g, ""), 10)
  return Number.isFinite(value) ? value : 0
}

/**
 * The round to open when resuming a draft: the one after the last round that
 * has any non-zero score, capped at the final round.
 */
export function resumeRound(entries: readonly Entry[]) {
  let lastPlayed = -1
  for (const entry of entries) {
    entry.scores.forEach((score, round) => {
      if (score !== 0) lastPlayed = Math.max(lastPlayed, round)
    })
  }
  return Math.min(lastPlayed + 1, ROUND_COUNT - 1)
}
