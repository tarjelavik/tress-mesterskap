"use client"

import { DotFilledIcon } from "@radix-ui/react-icons"
import Match from "@/app/(frontend)/matches/_components/match"
import FormattedDate from "@/components/date"
import { useLiveMatches } from "@/components/hooks/use-live-matches"
import { Badge } from "./ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card"

export default function LiveStreaming() {
  const { matches, connected: isConnected } = useLiveMatches()

  if (matches.length === 0) {
    // Nothing is being played: a quiet one-liner instead of a whole card.
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <DotFilledIcon
          className={`size-6 ${isConnected ? "text-green-500" : "text-red-500"}`}
        />
        {isConnected
          ? "Ingen spill pågår akkurat nå. Nye spill dukker opp her mens de spilles."
          : "Frakoblet fra live-oppdateringer"}
      </div>
    )
  }

  return (
    <Card className="flex flex-col justify-between rounded-lg flex-shrink-0">
      <CardHeader>
        <CardTitle className="flex gap-2 items-center justify-between">
          Live-strømming
          <Badge variant="outline" className="flex pl-0">
            {isConnected ? (
              <DotFilledIcon className="size-8 text-green-500 animate-pulse" />
            ) : (
              <DotFilledIcon className="size-8 text-red-500 animate-pulse" />
            )}
            {isConnected ? "Tilkoblet" : "Frakoblet"}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {matches.map((match) => (
            <div
              key={match._id}
              className="border-2 border-red-500 rounded-lg p-4 bg-red-50 dark:bg-red-900/10"
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="px-2 py-1 text-xs font-semibold bg-red-500 text-white rounded animate-pulse">
                  LIVE
                </span>
                {match.gameStart && (
                  <span className="text-xs text-gray-600 dark:text-gray-400">
                    Startet: <FormattedDate dateString={match.gameStart} />
                  </span>
                )}
              </div>
              <Match match={match} link={false} />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
