import assert from "node:assert/strict"
import { describe, it } from "node:test"
import {
  compareLeaderboard,
  formatRating,
  type GameLike,
  gameOutcomes,
  getPlayerRating,
  RATING_PRIOR_GAMES,
} from "./rating.ts"

const game = (totals: Record<string, number>): GameLike => ({
  results: Object.entries(totals).map(([id, total]) => ({
    player: { _ref: id },
    // Split the total over the five rounds; only the sum matters.
    score: [total, 0, 0, 0, 0],
  })),
})

describe("gameOutcomes", () => {
  it("gives the lowest total the win and the highest the last place", () => {
    const outcomes = gameOutcomes(game({ a: 100, b: 150, c: 200 }))
    assert.equal(outcomes.get("a")?.points, 1)
    assert.equal(outcomes.get("b")?.points, 0.5)
    assert.equal(outcomes.get("c")?.points, 0)
    assert.equal(outcomes.get("a")?.won, true)
    assert.equal(outcomes.get("b")?.won, false)
  })

  it("scales points by field size, so 2nd of 3 equals the middle of 5", () => {
    assert.equal(gameOutcomes(game({ a: 1, b: 2, c: 3 })).get("b")?.points, 0.5)
    assert.equal(
      gameOutcomes(game({ a: 1, b: 2, c: 3, d: 4, e: 5 })).get("c")?.points,
      0.5,
    )
  })

  it("lets tied players share the places they span and all count as winners", () => {
    const outcomes = gameOutcomes(game({ a: 100, b: 100, c: 200 }))
    assert.equal(outcomes.get("a")?.placement, 1.5)
    assert.equal(outcomes.get("a")?.points, 0.75)
    assert.equal(outcomes.get("b")?.won, true)
    assert.equal(outcomes.get("c")?.points, 0)
  })

  it("ignores games where nobody can be ranked", () => {
    assert.equal(gameOutcomes(game({ a: 100 })).size, 0)
    assert.equal(gameOutcomes({ results: null }).size, 0)
    assert.equal(
      gameOutcomes({ results: [{ player: null, score: [1] }] }).size,
      0,
    )
  })
})

describe("getPlayerRating", () => {
  it("starts everyone at 50 and moves towards their record", () => {
    assert.equal(getPlayerRating("a", []).rating, 50)

    const won = getPlayerRating("a", [game({ a: 1, b: 2, c: 3 })])
    assert.equal(won.wins, 1)
    // (1 point + 5 * 0.5) / (1 game + 5 prior games) = 3.5 / 6
    assert.ok(Math.abs(won.rating - (100 * 3.5) / 6) < 1e-9)
  })

  it("does not rank one lucky win above a long strong record", () => {
    const lucky = getPlayerRating("lucky", [game({ lucky: 1, x: 2, y: 3 })])
    const steady = getPlayerRating(
      "steady",
      Array.from({ length: 20 }, (_, i) =>
        game({ steady: i % 4 === 0 ? 2 : 1, x: 2, y: 3 }),
      ),
    )
    assert.ok(steady.rating > lucky.rating)
  })

  it("counts expected wins as the sum of 1 / players", () => {
    const rating = getPlayerRating("a", [
      game({ a: 1, b: 2 }),
      game({ a: 2, b: 1, c: 3, d: 4 }),
    ])
    assert.equal(rating.games, 2)
    assert.equal(rating.wins, 1)
    assert.equal(rating.expectedWins, 1 / 2 + 1 / 4)
  })

  it("flags players with very few games as provisional", () => {
    assert.equal(getPlayerRating("a", [game({ a: 1, b: 2 })]).provisional, true)
    assert.equal(
      getPlayerRating(
        "a",
        Array.from({ length: 3 }, () => game({ a: 1, b: 2 })),
      ).provisional,
      false,
    )
    assert.equal(RATING_PRIOR_GAMES, 5)
  })
})

describe("compareLeaderboard", () => {
  const row = (name: string, extra: object) => ({
    name,
    rating: 50,
    provisional: false,
    wins: 0,
    played: 10,
    average: 200,
    ...extra,
  })
  const order = (rows: ReturnType<typeof row>[]) =>
    [...rows].sort(compareLeaderboard).map((r) => r.name)

  it("sorts by rating, with provisional players last", () => {
    assert.deepEqual(
      order([
        row("low", { rating: 40 }),
        row("new", { rating: 90, provisional: true }),
        row("high", { rating: 60 }),
      ]),
      ["high", "low", "new"],
    )
  })

  it("treats ratings that look the same as tied and breaks the tie by wins", () => {
    assert.deepEqual(
      order([
        row("a", { rating: 56.327, wins: 1 }),
        row("b", { rating: 56.31, wins: 3 }),
        row("c", { rating: 56.6, wins: 0 }),
      ]),
      ["c", "b", "a"],
    )
  })

  it("then prefers the lower average total, more games, and name", () => {
    assert.deepEqual(
      order([row("x", { average: 210 }), row("y", { average: 190 })]),
      ["y", "x"],
    )
    assert.deepEqual(
      order([row("x", { played: 5 }), row("y", { played: 9 })]),
      ["y", "x"],
    )
    assert.deepEqual(order([row("b", {}), row("a", {})]), ["a", "b"])
  })
})

describe("formatRating", () => {
  it("uses one decimal and a comma", () => {
    assert.equal(formatRating(56.327), "56,3")
    assert.equal(formatRating(50), "50,0")
  })
})
