/**
 * Fan-out for the live match stream.
 *
 * Every viewer of the home page holds an open request, but they should not each
 * hold their own Sanity listener and refetch the data on every change. The hub
 * keeps ONE upstream listener while anybody is subscribed, fetches the snapshot
 * once per change and hands the same result to every subscriber.
 *
 * - Changes that arrive close together are coalesced into one fetch.
 * - Only one fetch runs at a time and results are delivered in order, so an older
 *   response can never overwrite a newer one.
 * - Subscribers are only notified when the snapshot actually changed.
 * - A slow periodic refresh covers dropped events and data that ages out (for
 *   example a match that passes the "recent" cut-off).
 */

export type LiveHubOptions<T> = {
  /** Fetches the current state. */
  fetchSnapshot: () => Promise<T>
  /**
   * Starts listening for upstream changes and returns a stop function.
   * `onChange` should be called for anything that may have changed the data;
   * `onError` when the listener has died for good.
   */
  listen: (
    onChange: () => void,
    onError: (error: unknown) => void,
  ) => () => void
  /** Wait this long after a change before fetching, to coalesce bursts. */
  debounceMs?: number
  /** Refetch this often even without events. 0 disables it. */
  refreshEveryMs?: number
  /** Wait this long before restarting a dead listener. */
  retryMs?: number
  equals?: (a: T, b: T) => boolean
  onError?: (error: unknown) => void
}

export type LiveHub<T> = {
  /** Subscribes and returns the unsubscribe function. */
  subscribe: (listener: (snapshot: T) => void) => () => void
  /** Number of current subscribers, for tests and logging. */
  size: () => number
}

const jsonEqual = <T>(a: T, b: T) => JSON.stringify(a) === JSON.stringify(b)

export function createLiveHub<T>({
  fetchSnapshot,
  listen,
  debounceMs = 250,
  refreshEveryMs = 60_000,
  retryMs = 5_000,
  equals = jsonEqual,
  onError = () => {},
}: LiveHubOptions<T>): LiveHub<T> {
  const subscribers = new Set<(snapshot: T) => void>()
  let last: { value: T } | null = null
  let stopListening: (() => void) | null = null
  let debounceTimer: ReturnType<typeof setTimeout> | null = null
  let retryTimer: ReturnType<typeof setTimeout> | null = null
  let refreshTimer: ReturnType<typeof setInterval> | null = null
  let running = false
  let again = false

  async function refresh() {
    if (running) {
      // A change arrived mid-fetch: go round once more when this one is done.
      again = true
      return
    }
    running = true
    try {
      do {
        again = false
        const value = await fetchSnapshot()
        if (subscribers.size === 0) return
        if (!last || !equals(last.value, value)) {
          last = { value }
          for (const listener of [...subscribers]) listener(value)
        }
      } while (again)
    } catch (error) {
      onError(error)
    } finally {
      running = false
    }
  }

  function schedule() {
    if (debounceTimer) clearTimeout(debounceTimer)
    debounceTimer = setTimeout(() => {
      debounceTimer = null
      void refresh()
    }, debounceMs)
  }

  function startListening() {
    stopListening = listen(schedule, (error) => {
      onError(error)
      stopListening = null
      if (subscribers.size === 0) return
      retryTimer = setTimeout(() => {
        retryTimer = null
        if (subscribers.size > 0 && !stopListening) {
          startListening()
          schedule()
        }
      }, retryMs)
    })
  }

  function stopAll() {
    stopListening?.()
    stopListening = null
    for (const timer of [debounceTimer, retryTimer]) {
      if (timer) clearTimeout(timer)
    }
    debounceTimer = null
    retryTimer = null
    if (refreshTimer) clearInterval(refreshTimer)
    refreshTimer = null
    // The data may change while nobody listens, so start fresh next time.
    last = null
  }

  return {
    subscribe(listener) {
      subscribers.add(listener)
      if (subscribers.size === 1) {
        startListening()
        if (refreshEveryMs > 0) {
          refreshTimer = setInterval(() => void refresh(), refreshEveryMs)
          refreshTimer.unref?.()
        }
      }
      if (last) listener(last.value)
      else if (!running) void refresh()

      let active = true
      return () => {
        if (!active) return
        active = false
        subscribers.delete(listener)
        if (subscribers.size === 0) stopAll()
      }
    },
    size: () => subscribers.size,
  }
}
