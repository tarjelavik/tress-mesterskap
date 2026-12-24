import assert from "node:assert/strict"
import { describe, it } from "node:test"
import {
  getBestAndWorstGame,
  getRoundAverages,
  getRoundStrengths,
  type StatsGame,
} from "./playerStats.ts"

const game = (
  scores: Record<string, number[]>,
  extra: Partial<StatsGame> = {},
): StatsGame => ({
  ...extra,
  results: Object.entries(scores).map(([id, score]) => ({
    player: { _ref: id },
    score,
  })),
})

describe("getRoundAverages", () => {
  it("averages the player and the opponents in the same games per round", () => {
    const games = [
      game({
        me: [10, 0, 0, 0, 0],
        a: [20, 10, 0, 0, 0],
        b: [30, 10, 0, 0, 0],
      }),
      game({ me: [30, 20, 0, 0, 0], a: [40, 0, 0, 0, 0] }),
    ]
    const result = getRoundAverages("me", games)
    assert.equal(result.games, 2)
    assert.deepEqual(result.player, [20, 10, 0, 0, 0])
    // Opponent scores in round 1: 20, 30 and 40.
    assert.equal(result.field[0], 30)
    assert.ok(Math.abs(result.field[1] - 20 / 3) < 1e-9)
  })

  it("skips games without opponents and games the player is not in", () => {
    const games = [
      game({ me: [10, 10, 10, 10, 10] }),
      game({ a: [1, 1, 1, 1, 1], b: [2, 2, 2, 2, 2] }),
    ]
    const result = getRoundAverages("me", games)
    assert.equal(result.games, 0)
    assert.deepEqual(result.player, [0, 0, 0, 0, 0])
  })

  it("treats missing rounds as zero", () => {
    const result = getRoundAverages("me", [game({ me: [4], a: [8] })])
    assert.deepEqual(result.player, [4, 0, 0, 0, 0])
    assert.deepEqual(result.field, [8, 0, 0, 0, 0])
  })
})

describe("getBestAndWorstGame", () => {
  it("returns the lowest and highest totals with their game", () => {
    const games = [
      game({ me: [50, 50, 0, 0, 0] }, { name: "A", gameStart: "2024-01-01" }),
      game({ me: [10, 20, 0, 0, 0] }, { name: "B", gameStart: "2024-02-01" }),
      game({ me: [100, 100, 0, 0, 0] }, { name: "C", gameStart: "2024-03-01" }),
    ]
    const result = getBestAndWorstGame("me", games)
    assert.equal(result?.best.total, 30)
    assert.equal(result?.best.name, "B")
    assert.equal(result?.worst.total, 200)
    assert.equal(result?.worst.name, "C")
  })

  it("is null without games", () => {
    assert.equal(getBestAndWorstGame("me", []), null)
  })
})

describe("getRoundStrengths", () => {
  it("finds the round with the lowest and highest score compared with the field", () => {
    const result = getRoundStrengths({
      games: 3,
      player: [10, 30, 20, 20, 20],
      field: [20, 20, 20, 20, 15],
    })
    assert.equal(result?.strongest.round, 0)
    assert.equal(result?.strongest.difference, -10)
    assert.equal(result?.weakest.round, 1)
    assert.equal(result?.weakest.name, "En av hver")
  })
})
