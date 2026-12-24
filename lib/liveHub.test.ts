import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { createLiveHub } from "./liveHub.ts"

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** A hub wired to fakes, with handles to trigger and inspect everything. */
function setup(initial = 1) {
  let value = initial
  let fetches = 0
  let listeners = 0
  let stops = 0
  let onChange = () => {}
  let onDead: (error: unknown) => void = () => {}
  let delay = 0
  const hub = createLiveHub<number>({
    fetchSnapshot: async () => {
      fetches += 1
      const snapshot = value
      if (delay) await sleep(delay)
      return snapshot
    },
    listen: (change, dead) => {
      listeners += 1
      onChange = change
      onDead = dead
      return () => {
        stops += 1
      }
    },
    debounceMs: 5,
    refreshEveryMs: 0,
    retryMs: 10,
  })
  return {
    hub,
    set: (next: number) => {
      value = next
    },
    setDelay: (ms: number) => {
      delay = ms
    },
    change: () => onChange(),
    kill: () => onDead(new Error("dead")),
    stats: () => ({ fetches, listeners, stops }),
  }
}

describe("createLiveHub", () => {
  it("shares one listener and one fetch between subscribers", async () => {
    const t = setup()
    const a: number[] = []
    const b: number[] = []
    t.hub.subscribe((v) => a.push(v))
    t.hub.subscribe((v) => b.push(v))
    await sleep(20)
    assert.deepEqual(a, [1])
    assert.deepEqual(b, [1])
    assert.deepEqual(t.stats(), { fetches: 1, listeners: 1, stops: 0 })
  })

  it("gives a late subscriber the latest snapshot without refetching", async () => {
    const t = setup()
    t.hub.subscribe(() => {})
    await sleep(20)
    const late: number[] = []
    t.hub.subscribe((v) => late.push(v))
    assert.deepEqual(late, [1])
    assert.equal(t.stats().fetches, 1)
  })

  it("coalesces a burst of changes into one fetch", async () => {
    const t = setup()
    const seen: number[] = []
    t.hub.subscribe((v) => seen.push(v))
    await sleep(20)
    t.set(2)
    for (let i = 0; i < 10; i++) t.change()
    await sleep(30)
    assert.deepEqual(seen, [1, 2])
    assert.equal(t.stats().fetches, 2)
  })

  it("does not notify when nothing changed", async () => {
    const t = setup()
    const seen: number[] = []
    t.hub.subscribe((v) => seen.push(v))
    await sleep(20)
    t.change()
    await sleep(20)
    assert.deepEqual(seen, [1])
  })

  it("fetches again after a change that arrives mid-fetch, in order", async () => {
    const t = setup()
    const seen: number[] = []
    t.hub.subscribe((v) => seen.push(v))
    await sleep(20)
    t.setDelay(30)
    t.set(2)
    t.change()
    await sleep(15) // the fetch for 2 is now in flight
    t.set(3)
    t.change()
    await sleep(120)
    assert.deepEqual(seen, [1, 2, 3])
  })

  it("stops listening when the last subscriber leaves and starts fresh", async () => {
    const t = setup()
    const off = t.hub.subscribe(() => {})
    await sleep(20)
    off()
    assert.equal(t.stats().stops, 1)
    assert.equal(t.hub.size(), 0)

    t.set(7)
    const seen: number[] = []
    t.hub.subscribe((v) => seen.push(v))
    await sleep(20)
    assert.deepEqual(seen, [7])
    assert.equal(t.stats().listeners, 2)
  })

  it("restarts a dead listener while somebody is subscribed", async () => {
    const t = setup()
    const seen: number[] = []
    t.hub.subscribe((v) => seen.push(v))
    await sleep(20)
    t.set(2)
    t.kill()
    await sleep(60)
    assert.equal(t.stats().listeners, 2)
    assert.deepEqual(seen, [1, 2])
  })

  it("ignores a second unsubscribe", async () => {
    const t = setup()
    const off = t.hub.subscribe(() => {})
    const other = t.hub.subscribe(() => {})
    off()
    off()
    assert.equal(t.hub.size(), 1)
    other()
    assert.equal(t.stats().stops, 1)
  })
})
