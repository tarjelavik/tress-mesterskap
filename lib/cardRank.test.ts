import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { cardForPosition } from "./cardRank.ts"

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
