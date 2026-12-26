import assert from "node:assert/strict"
import { describe, it } from "node:test"
import {
  type CARD_RANKS,
  cardForPosition,
  pipLayout,
  spreadOverDeck,
} from "./cardRank.ts"

describe("cardForPosition", () => {
  it("goes through the suits for each value: ace of spades, hearts, diamonds, clubs", () => {
    assert.deepEqual(cardForPosition(0), { rank: "A", suit: "S" })
    assert.deepEqual(cardForPosition(1), { rank: "A", suit: "H" })
    assert.deepEqual(cardForPosition(2), { rank: "A", suit: "D" })
    assert.deepEqual(cardForPosition(3), { rank: "A", suit: "C" })
    assert.deepEqual(cardForPosition(4), { rank: "K", suit: "S" })
    assert.deepEqual(cardForPosition(51), { rank: "2", suit: "C" })
  })

  it("starts over after 52 cards", () => {
    assert.deepEqual(cardForPosition(52), { rank: "A", suit: "S" })
  })
})

describe("spreadOverDeck", () => {
  const rows = (ratings: number[]) =>
    ratings.map((rating, i) => ({ id: `p${i}`, rating }))

  it("puts the best on the ace of spades and the weakest on the last card", () => {
    const result = spreadOverDeck(rows([80, 50, 20]))
    assert.equal(result.p0, 0)
    assert.equal(result.p1, 26)
    assert.equal(result.p2, 51)
  })

  it("spaces players by how far apart their ratings are", () => {
    const result = spreadOverDeck(rows([100, 98, 0]))
    assert.ok(result.p1 - result.p0 < 3)
    assert.ok(result.p2 - result.p1 > 40)
  })

  it("never gives two players the same card, even on equal ratings", () => {
    const result = spreadOverDeck(rows([50, 50, 50, 50]))
    assert.deepEqual(Object.values(result), [0, 1, 2, 3])
  })

  it("copes with one player and with none", () => {
    assert.deepEqual(spreadOverDeck(rows([42])), { p0: 0 })
    assert.deepEqual(spreadOverDeck([]), {})
  })
})

describe("pipLayout", () => {
  it("has as many pips as the value of the card, and one for the ace", () => {
    const values: Record<string, number> = {
      A: 1,
      "2": 2,
      "3": 3,
      "4": 4,
      "5": 5,
      "6": 6,
      "7": 7,
      "8": 8,
      "9": 9,
      "10": 10,
    }
    for (const [rank, count] of Object.entries(values)) {
      assert.equal(
        pipLayout(rank as (typeof CARD_RANKS)[number]).length,
        count,
        rank,
      )
    }
  })

  it("has no pips on the court cards", () => {
    for (const rank of ["J", "Q", "K"] as const) {
      assert.deepEqual(pipLayout(rank), [])
    }
  })

  it("keeps the layout the same top and bottom, apart from the odd middle pips", () => {
    // Every pip at height y has a mirror at 1 - y, except 3, 5, 7 and 9 which have a
    // single pip in the middle row.
    for (const rank of ["2", "4", "6", "8", "10"] as const) {
      const pips = pipLayout(rank)
      for (const pip of pips) {
        const mirrored = pips.some(
          (other) =>
            other.x === pip.x && Math.abs(other.y - (1 - pip.y)) < 1e-9,
        )
        assert.ok(mirrored, `${rank} at ${pip.x},${pip.y}`)
      }
    }
  })
})
