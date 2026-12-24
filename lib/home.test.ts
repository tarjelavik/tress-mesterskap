import assert from "node:assert/strict"
import { describe, it } from "node:test"
import {
  bestGameEver,
  type HomePlayer,
  latestYear,
  yearStandings,
} from "./home.ts"

const game = (id: string, date: string, scores: Record<string, number[]>) => ({
  _id: id,
  name: id,
  gameStart: `${date}T12:00:00Z`,
  results: Object.entries(scores).map(([player, score]) => ({
    player: { _ref: player },
    score,
  })),
})

const games = [
  game("g1", "2024-03-01", {
    a: [10, 10, 10, 10, 10],
    b: [20, 20, 20, 20, 20],
    c: [30, 30, 30, 30, 30],
  }),
  game("g2", "2025-03-01", {
    a: [40, 40, 40, 40, 40],
    b: [5, 5, 5, 5, 5],
    c: [50, 50, 50, 50, 50],
  }),
  game("g3", "2025-04-01", {
    a: [40, 40, 40, 40, 40],
    b: [5, 5, 5, 5, 5],
    c: [50, 50, 50, 50, 50],
  }),
  game("g4", "2025-05-01", {
    a: [40, 40, 40, 40, 40],
    b: [5, 5, 5, 5, 5],
    c: [50, 50, 50, 50, 50],
  }),
]
const gamesOf = (id: string) =>
  games.filter((g) => g.results.some((r) => r.player._ref === id))
const players: HomePlayer[] = ["a", "b", "c"].map((id) => ({
  _id: id,
  name: id.toUpperCase(),
  games: gamesOf(id),
}))

describe("latestYear", () => {
  it("finds the newest year", () => assert.equal(latestYear(players), 2025))
  it("is null without games", () =>
    assert.equal(latestYear([{ _id: "x", name: "X", games: [] }]), null))
})

describe("yearStandings", () => {
  it("ranks only the games of the year, best first", () => {
    const top = yearStandings(players, 2025)
    assert.deepEqual(
      top.map((s) => [s.player._id, s.wins, s.played]),
      [
        ["b", 3, 3],
        ["a", 0, 3],
        ["c", 0, 3],
      ],
    )
  })

  it("respects the limit and skips players without games that year", () => {
    assert.equal(yearStandings(players, 2025, 1).length, 1)
    assert.equal(yearStandings(players, 2019).length, 0)
  })
})

describe("bestGameEver", () => {
  it("returns the lowest complete total with 3+ players", () => {
    const best = bestGameEver(players)
    assert.equal(best?.total, 25)
    assert.equal(best?.player._id, "b")
  })

  it("ignores incomplete, unscored (all zero) and two-player games", () => {
    const partial: HomePlayer[] = [
      {
        _id: "a",
        name: "A",
        games: [
          game("p1", "2025-01-01", {
            a: [0, 0],
            b: [5, 5, 5, 5, 5],
            c: [9, 9, 9, 9, 9],
          }),
          game("p2", "2025-01-02", { a: [0, 0, 0, 0, 0], b: [5, 5, 5, 5, 5] }),
          game("p3", "2025-01-03", {
            a: [0, 0, 0, 0, 0],
            b: [5, 5, 5, 5, 5],
            c: [9, 9, 9, 9, 9],
          }),
        ],
      },
    ]
    assert.equal(bestGameEver(partial), null)
  })
})
