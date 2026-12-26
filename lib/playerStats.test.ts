import assert from "node:assert/strict"
import { describe, it } from "node:test"
import {
  addRunningAverages,
  filterSeriesByYear,
  getBestAndWorstGame,
  getGameSeries,
  getPerfectGames,
  getPlacementCounts,
  getRoundAverages,
  getRoundStrengths,
  getSeriesYears,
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

describe("game series", () => {
  const game = (
    id: string,
    scores: Record<string, number[]>,
    date = "2025-01-01",
  ) => ({
    _id: id,
    name: id,
    gameStart: `${date}T12:00:00Z`,
    results: Object.entries(scores).map(([player, score]) => ({
      player: { _ref: player },
      score,
    })),
  })

  it("returns one point per game with placement and winner flag", () => {
    const series = getGameSeries("me", [
      game("1", { me: [10, 10], you: [20, 20] }),
      game("2", { me: [30, 30], you: [5, 5] }),
      game("3", { you: [1, 1] }),
    ])
    assert.deepEqual(
      series.map((p) => [p.total, p.placement, p.isWinner]),
      [
        [20, 1, true],
        [60, 2, false],
      ],
    )
  })

  it("does not count a solo game as a win", () => {
    const [point] = getGameSeries("me", [game("1", { me: [5] })])
    assert.equal(point.isWinner, false)
  })

  it("adds career and windowed averages", () => {
    const series = getGameSeries(
      "me",
      [1, 2, 3].map((n) => game(String(n), { me: [n * 10], you: [0] })),
    )
    const withAverages = addRunningAverages(series, 2)
    assert.deepEqual(
      withAverages.map((p) => p.recentAverage),
      [10, 15, 25],
    )
    assert.deepEqual(
      withAverages.map((p) => p.careerAverage),
      [10, 15, 20],
    )
  })

  it("lists years and filters by year, averaging only within the year", () => {
    const series = getGameSeries("me", [
      game("1", { me: [100], you: [0] }, "2024-05-01"),
      game("2", { me: [10], you: [0] }, "2025-05-01"),
      game("3", { me: [20], you: [0] }, "2025-06-01"),
    ])
    assert.deepEqual(getSeriesYears(series), ["2024", "2025"])
    const shown = addRunningAverages(filterSeriesByYear(series, "2025"))
    assert.deepEqual(
      shown.map((p) => p.careerAverage),
      [10, 15],
    )
    assert.equal(filterSeriesByYear(series, null).length, 3)
  })
})

describe("getPlacementCounts", () => {
  const point = (placement: number, players: number) => ({
    id: `${placement}-${players}`,
    name: null,
    gameStart: null,
    total: 0,
    placement,
    players,
    isWinner: placement === 1,
  })

  it("counts each place and folds the rest into the last bucket", () => {
    const counts = getPlacementCounts(
      [
        point(1, 5),
        point(1, 4),
        point(2, 5),
        point(7, 8),
        point(6, 6),
        point(9, 9),
      ],
      6,
    )
    assert.deepEqual(counts, [2, 1, 0, 0, 0, 3])
  })

  it("skips games with no one to compare against", () => {
    assert.deepEqual(getPlacementCounts([point(1, 1)], 3), [0, 0, 0])
  })
})

describe("getPerfectGames", () => {
  it("finds all-zero games, newest first, with the opponents' totals", () => {
    const games = [
      game(
        { me: [0, 0, 0, 0, 0], a: [50, 0, 0, 0, 0], b: [20, 0, 0, 0, 0] },
        { _id: "old", gameStart: "2025-01-01" },
      ),
      game({ me: [10, 0, 0, 0, 0], a: [0, 0, 0, 0, 0] }, { _id: "no" }),
      game(
        { me: [0, 0, 0, 0, 0], a: [5, 5, 0, 0, 0] },
        { _id: "new", gameStart: "2026-01-01" },
      ),
    ]
    const result = getPerfectGames("me", games)
    assert.deepEqual(
      result.map((g) => g.id),
      ["new", "old"],
    )
    assert.deepEqual(result[1].opponentTotals, [20, 50])
  })

  it("ignores unscored, half-entered and solo games", () => {
    const games = [
      game({ me: [0, 0, 0, 0, 0], a: [0, 0, 0, 0, 0] }),
      game({ me: [0, 0, 0, 0], a: [30, 0, 0, 0, 0] }),
      game({ me: [0, 0, 0, 0, 0] }),
    ]
    assert.deepEqual(getPerfectGames("me", games), [])
  })
})
