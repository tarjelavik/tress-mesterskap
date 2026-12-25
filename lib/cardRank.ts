/**
 * The playing card a player gets for their place in the overall ranking: the best
 * player is the ace of spades, the next the king of spades, and so on down to the
 * two of spades. Then comes the ace of hearts, then diamonds and clubs, so the
 * suits rank like in bridge. After the last card (52 players) it starts over.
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

/** The card for the nth best player, counting from 0. */
export function cardForPosition(position: number): {
  rank: CardRank
  suit: CardSuit
} {
  const index = ((position % 52) + 52) % 52
  return {
    rank: CARD_RANKS[index % CARD_RANKS.length],
    suit: CARD_SUITS[Math.floor(index / CARD_RANKS.length)],
  }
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
