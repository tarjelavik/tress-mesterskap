import assert from "node:assert/strict"
import { describe, it } from "node:test"
import {
  hasActiveFilters,
  matchFiltersToSearch,
  pageWindow,
  parseMatchFilters,
  totalPages,
} from "./matchFilters.ts"

describe("parseMatchFilters", () => {
  it("uses defaults for an empty URL", () => {
    assert.deepEqual(parseMatchFilters({}), {
      year: null,
      players: [],
      winner: null,
      tournament: null,
      sort: "newest",
      page: 1,
    })
  })

  it("reads one or many players and drops duplicates", () => {
    assert.deepEqual(parseMatchFilters({ player: "a" }).players, ["a"])
    assert.deepEqual(parseMatchFilters({ player: ["a", "b", "a"] }).players, [
      "a",
      "b",
    ])
  })

  it("ignores malformed values", () => {
    const filters = parseMatchFilters({
      year: "20x5",
      page: "-3",
      sort: "sideways",
    })
    assert.equal(filters.year, null)
    assert.equal(filters.page, 1)
    assert.equal(filters.sort, "newest")
  })
})

describe("matchFiltersToSearch", () => {
  it("round-trips and leaves out defaults", () => {
    assert.equal(matchFiltersToSearch(parseMatchFilters({})), "")
    const filters = parseMatchFilters({
      year: "2025",
      player: ["a", "b"],
      winner: "a",
      tournament: "t1",
      sort: "oldest",
      page: "3",
    })
    assert.deepEqual(
      parseMatchFilters(
        Object.fromEntries(
          [...new URLSearchParams(matchFiltersToSearch(filters))].map(
            ([key, value]) => [key, key === "player" ? ["a", "b"] : value],
          ),
        ),
      ),
      filters,
    )
  })
})

describe("hasActiveFilters", () => {
  it("ignores the page number", () => {
    assert.equal(hasActiveFilters(parseMatchFilters({ page: "4" })), false)
    assert.equal(hasActiveFilters(parseMatchFilters({ year: "2024" })), true)
  })
})

describe("paging", () => {
  it("always has at least one page", () => {
    assert.equal(totalPages(0), 1)
    assert.equal(totalPages(10), 1)
    assert.equal(totalPages(11), 2)
  })

  it("shows a window with gaps", () => {
    assert.deepEqual(pageWindow(1, 3), [1, 2, 3])
    assert.deepEqual(pageWindow(1, 12), [1, 2, null, 12])
    assert.deepEqual(pageWindow(6, 12), [1, null, 5, 6, 7, null, 12])
    assert.deepEqual(pageWindow(3, 12), [1, 2, 3, 4, null, 12])
  })
})
