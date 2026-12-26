/**
 * The playing card a player gets for their place in the overall ranking. The deck
 * is ordered by value, then suit: ace of spades, ace of hearts, ace of diamonds,
 * ace of clubs, then the kings in the same order, and so on down to the two of
 * clubs. The cards are spread over the whole deck by relative success, so the
 * gap between two players on the list is as big as the gap in their ratings.
 */

export const CARD_RANKS = [
  "A",
  "K",
  "Q",
  "J",
  "10",
  "9",
  "8",
  "7",
  "6",
  "5",
  "4",
  "3",
  "2",
] as const

/** Spades, hearts, diamonds, clubs: the best suit first. */
export const CARD_SUITS = ["S", "H", "D", "C"] as const

export type CardRank = (typeof CARD_RANKS)[number]
export type CardSuit = (typeof CARD_SUITS)[number]

/** The nth card of the deck, counting from the ace of spades (0). */
export function cardForPosition(position: number): {
  rank: CardRank
  suit: CardSuit
} {
  const index = ((position % 52) + 52) % 52
  return {
    rank: CARD_RANKS[Math.floor(index / CARD_SUITS.length)],
    suit: CARD_SUITS[index % CARD_SUITS.length],
  }
}

/**
 * Where in the deck each player lands. Takes the players best first with their
 * rating (higher is better). The best player gets the ace of spades (0) and the
 * weakest the last card (51), the rest in between in proportion to their rating.
 * Players never share a card, and a player never gets a better card than someone
 * ranked above them.
 */
export function spreadOverDeck(
  ranked: readonly { id: string; rating: number }[],
  deckSize = 52,
): Record<string, number> {
  const best = ranked[0]?.rating ?? 0
  const worst = ranked[ranked.length - 1]?.rating ?? 0
  const span = best - worst
  const last = deckSize - 1
  const result: Record<string, number> = {}
  let previous = -1
  ranked.forEach(({ id, rating }, i) => {
    const wanted = span > 0 ? Math.round(((best - rating) / span) * last) : 0
    // Keep the order, and leave room for everyone below.
    const index = Math.min(
      Math.max(wanted, previous + 1),
      last - (ranked.length - 1 - i),
    )
    result[id] = Math.max(index, previous + 1)
    previous = result[id]
  })
  return result
}

export type Pip = {
  /** 0 is the left column, 0.5 the middle and 1 the right one. */
  x: 0 | 0.5 | 1
  /** 0 is the top of the pip area and 1 the bottom. */
  y: number
}

const L = 0
const C = 0.5
const R = 1

/** Pips in the left and right column at each of the given heights. */
const sides = (...ys: number[]): Pip[] =>
  ys.flatMap((y) => [
    { x: L, y },
    { x: R, y },
  ])

const mid = (...ys: number[]): Pip[] => ys.map((y) => ({ x: C, y }))

/**
 * Where the pips go on a number card, as on a standard deck. Pips in the lower half
 * are drawn upside down, as on a real card. Aces have one big pip; the court cards
 * (J, Q, K) have none here.
 */
export function pipLayout(rank: CardRank): Pip[] {
  switch (rank) {
    case "A":
      return mid(0.5)
    case "2":
      return mid(0, 1)
    case "3":
      return mid(0, 0.5, 1)
    case "4":
      return sides(0, 1)
    case "5":
      return [...sides(0, 1), ...mid(0.5)]
    case "6":
      return sides(0, 0.5, 1)
    case "7":
      return [...sides(0, 0.5, 1), ...mid(0.25)]
    case "8":
      return [...sides(0, 0.5, 1), ...mid(0.25, 0.75)]
    case "9":
      return [...sides(0, 1 / 3, 2 / 3, 1), ...mid(0.5)]
    case "10":
      return [...sides(0, 1 / 3, 2 / 3, 1), ...mid(1 / 6, 5 / 6)]
    default:
      return []
  }
}
