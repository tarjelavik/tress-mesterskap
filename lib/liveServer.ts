import "server-only"
import { createClient } from "next-sanity"
import { apiVersion, dataset, projectId } from "@/sanity/env"
import { LIVE_MATCHES_QUERY } from "./api"
import { LIVE_LISTEN_QUERY, liveSince } from "./live"
import { createLiveHub } from "./liveHub"

const client = createClient({
  apiVersion,
  dataset,
  projectId,
  useCdn: false,
  perspective: "raw",
  token: process.env.SANITY_API_READ_TOKEN,
  ignoreBrowserTokenWarning: true,
})

export function fetchLiveMatches() {
  return client.fetch(LIVE_MATCHES_QUERY, { since: liveSince() })
}

export type LiveMatches = Awaited<ReturnType<typeof fetchLiveMatches>>

/**
 * One hub per server instance, shared by all open streams. It lives on
 * `globalThis` so hot reloads in development don't leave an orphaned listener.
 */
const globalForHub = globalThis as typeof globalThis & {
  __tressLiveHub?: ReturnType<typeof createLiveHub<LiveMatches>>
}

function createHub() {
  return createLiveHub<LiveMatches>({
    fetchSnapshot: fetchLiveMatches,
    listen: (onChange, onError) => {
      const subscription = client
        .listen(
          LIVE_LISTEN_QUERY,
          {},
          {
            includeResult: false,
            includeMutations: false,
            // Wait until the change can be queried, so the refetch sees it.
            visibility: "query",
            events: ["mutation", "welcome", "reconnect"],
          },
        )
        .subscribe({ next: onChange, error: onError })
      return () => subscription.unsubscribe()
    },
    onError: (error) => console.error("Live matches:", error),
  })
}

globalForHub.__tressLiveHub ??= createHub()
export const liveHub = globalForHub.__tressLiveHub
