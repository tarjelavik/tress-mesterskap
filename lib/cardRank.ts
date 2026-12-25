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
