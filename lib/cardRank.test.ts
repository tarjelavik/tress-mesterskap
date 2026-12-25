import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { type CARD_RANKS, cardForPosition, pipLayout } from "./cardRank.ts"

describe("cardForPosition", () => {
  it("gives the best player the ace of spades and then goes down", () => {
    assert.deepEqual(cardForPosition(0), { rank: "A", suit: "S" })
    assert.deepEqual(cardForPosition(1), { rank: "K", suit: "S" })
    assert.deepEqual(cardForPosition(4), { rank: "10", suit: "S" })
    assert.deepEqual(cardForPosition(12), { rank: "2", suit: "S" })
  })

  it("moves on to hearts, diamonds and clubs", () => {
    assert.deepEqual(cardForPosition(13), { rank: "A", suit: "H" })
    assert.deepEqual(cardForPosition(26), { rank: "A", suit: "D" })
    assert.deepEqual(cardForPosition(51), { rank: "2", suit: "C" })
  })

  it("starts over after 52 players", () => {
    assert.deepEqual(cardForPosition(52), { rank: "A", suit: "S" })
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
