import type { MatchData } from "@/lib/types"
import Match from "./match"

export function Matches({ matches }: { matches: MatchData[] }) {
  if (matches.length === 0) {
    return (
      <p className="py-12 text-center text-muted-foreground">
        Ingen kamper passer til filtrene.
      </p>
    )
  }
  return (
    <div className="grid grid-cols-1 gap-4">
      {matches.map((match) => (
        <Match key={match._id} match={match} />
      ))}
    </div>
  )
}
