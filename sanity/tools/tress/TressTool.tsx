import { Card } from "@sanity/ui"
import { useCallback } from "react"
import { useRouter } from "sanity/router"
import { MatchScreen } from "./MatchScreen"
import { StartScreen } from "./StartScreen"

/**
 * Mobile-friendly score entry for Tress. The open match lives in the URL
 * (`/tress/<matchId>`), so a refresh or a dropped connection resumes where you were.
 */
export function TressTool() {
  const router = useRouter()
  const matchId =
    typeof router.state.matchId === "string" ? router.state.matchId : null

  const open = useCallback(
    (id: string) => router.navigate({ matchId: id }),
    [router],
  )
  const exit = useCallback(() => router.navigate({}), [router])

  return (
    <Card height="fill" style={{ overflow: "auto" }}>
      <div style={{ maxWidth: 640, margin: "0 auto" }}>
        {matchId ? (
          <MatchScreen key={matchId} matchId={matchId} onExit={exit} />
        ) : (
          <StartScreen onOpen={open} />
        )}
      </div>
    </Card>
  )
}
