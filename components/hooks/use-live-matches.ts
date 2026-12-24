"use client"

import { useEffect, useState } from "react"
import type { LIVE_MATCHES_QUERY_RESULT } from "@/sanity.types"

export type LiveMatch = LIVE_MATCHES_QUERY_RESULT[number]

/** No message or heartbeat for this long means the connection is dead. */
const SILENCE_LIMIT_MS = 50_000
/** How long a dropped connection may be retrying before we call it "offline". */
const OFFLINE_AFTER_MS = 5_000
/** Polling is only a fallback while the stream is down. */
const POLL_EVERY_MS = 5_000

async function fetchSnapshot(): Promise<LiveMatch[]> {
  const response = await fetch("/api/draft-matches", { cache: "no-store" })
  if (!response.ok) throw new Error(`Live matches: ${response.status}`)
  return (await response.json()).matches ?? []
}

const sameMatches = (a: LiveMatch[], b: LiveMatch[]) =>
  JSON.stringify(a) === JSON.stringify(b)

/**
 * Matches that are being played right now, kept up to date over a server-sent
 * event stream.
 *
 * - The browser reconnects the stream by itself; we only add a watchdog for
 *   connections that go silent.
 * - While the stream is down we poll, and stop as soon as it is back.
 * - The stream is closed while the tab is hidden and reopened (with a fresh
 *   snapshot) when it becomes visible again.
 */
export function useLiveMatches() {
  const [matches, setMatches] = useState<LiveMatch[]>([])
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    let source: EventSource | null = null
    let watchdog: ReturnType<typeof setTimeout> | undefined
    let offlineTimer: ReturnType<typeof setTimeout> | undefined
    let pollTimer: ReturnType<typeof setInterval> | undefined
    let disposed = false

    const apply = (next: LiveMatch[]) =>
      setMatches((previous) => (sameMatches(previous, next) ? previous : next))

    const stopPolling = () => {
      clearInterval(pollTimer)
      pollTimer = undefined
    }

    const startPolling = () => {
      if (pollTimer) return
      const poll = () =>
        fetchSnapshot()
          .then(apply)
          .catch(() => {})
      void poll()
      pollTimer = setInterval(poll, POLL_EVERY_MS)
    }

    const armWatchdog = () => {
      clearTimeout(watchdog)
      watchdog = setTimeout(() => {
        // Silent connection: drop it and open a new one.
        close()
        open()
      }, SILENCE_LIMIT_MS)
    }

    const close = () => {
      clearTimeout(watchdog)
      clearTimeout(offlineTimer)
      source?.close()
      source = null
    }

    const open = () => {
      if (disposed || source) return
      const next = new EventSource("/api/draft-matches/stream")
      source = next

      next.onopen = () => {
        clearTimeout(offlineTimer)
        stopPolling()
        setConnected(true)
        armWatchdog()
      }
      next.onmessage = (event) => {
        armWatchdog()
        try {
          const data = JSON.parse(event.data)
          if (data.type === "update") apply(data.matches ?? [])
        } catch (error) {
          console.error("Bad live message:", error)
        }
      }
      next.addEventListener("ping", armWatchdog)
      next.onerror = () => {
        // The browser retries on its own. Only show "offline" if that drags on,
        // so the planned reconnect every few minutes doesn't flash red.
        if (!offlineTimer) {
          offlineTimer = setTimeout(() => {
            setConnected(false)
            startPolling()
          }, OFFLINE_AFTER_MS)
        }
        // A closed source (e.g. the server answered with an error) won't retry.
        if (next.readyState === EventSource.CLOSED) {
          close()
          startPolling()
          setConnected(false)
          setTimeout(open, 15_000)
        }
      }
    }

    const onVisibility = () => {
      if (document.hidden) {
        close()
        stopPolling()
      } else {
        open()
      }
    }

    document.addEventListener("visibilitychange", onVisibility)
    if (!document.hidden) open()

    return () => {
      disposed = true
      document.removeEventListener("visibilitychange", onVisibility)
      close()
      stopPolling()
    }
  }, [])

  return { matches, connected }
}
