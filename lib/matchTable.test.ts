import assert from "node:assert/strict"
import { describe, it } from "node:test"
import {
  bestScorePerRound,
  cumulativeScores,
  rankRows,
  roundWinners,
} from "./matchTable.ts"

describe("rankRows", () => {
  it("sorts by total with the lowest first and pads missing rounds", () => {
    const rows = rankRows([
      { id: "a", score: [50, 50, 50, 50, 50] },
      { id: "b", score: [10, 10] },
      { id: "c", score: null },
    ])
    assert.deepEqual(
      rows.map((row) => row.result.id),
      ["c", "b", "a"],
    )
    assert.deepEqual(rows[1].scores, [10, 10, 0, 0, 0])
    assert.equal(rows[2].total, 250)
  })

  it("lets tied totals share a placement and keeps their entered order", () => {
    const rows = rankRows([
      { id: "a", score: [10, 0, 0, 0, 0] },
      { id: "b", score: [20, 0, 0, 0, 0] },
      { id: "c", score: [10, 0, 0, 0, 0] },
    ])
    assert.deepEqual(
      rows.map((row) => row.result.id),
      ["a", "c", "b"],
    )
    assert.deepEqual(
      rows.map((row) => row.placement),
      [1.5, 1.5, 3],
    )
  })
})

describe("bestScorePerRound", () => {
  it("returns the lowest score per round, or null when nobody stands out", () => {
    const rows = rankRows([
      { score: [10, 5, 0, 0, 0] },
      { score: [20, 5, 0, 0, 0] },
    ])
    assert.deepEqual(bestScorePerRound(rows), [10, null, null, null, null])
  })
})

describe("roundWinners", () => {
  it("lists who had the lowest score in each round, ties included", () => {
    const rows = [
      { scores: [5, 10, 0, 0, 0] },
      { scores: [5, 2, 0, 0, 0] },
      { scores: [9, 2, 0, 0, 0] },
    ]
    assert.deepEqual(roundWinners(rows), [[0, 1], [1, 2], [], [], []])
  })
})

describe("cumulativeScores", () => {
  it("adds the rounds up as they are played", () => {
    assert.deepEqual(cumulativeScores([10, 5, 0, 20, 1]), [10, 15, 15, 35, 36])
  })
})
