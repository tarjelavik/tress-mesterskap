import type { Metadata } from "next"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { getAllLeaderboard, getMatchesByYear } from "@/lib/api"
import { getLeaderboard } from "@/lib/functions"

export const metadata: Metadata = {
  title: "Resultatliste",
  description: "Resultatliste for VM i tress (på Vaksdal).",
}

export default async function LeaderBoardPage() {
  const leaderboard = await getAllLeaderboard()
  const years = await getMatchesByYear()
  const data = getLeaderboard(leaderboard) ?? []

  return (
    <div className="flex-col flex">
      <div className="flex-1 space-y-4 p-8 pt-0 min-h-screen">
        <h2 className="text-3xl font-bold tracking-tight">Resultatliste</h2>
        <div className="flex flex-wrap gap-4 items-baseline space-y-2">
          {years
            ? years.map((year) => (
                <Button key={year} variant="outline" asChild>
                  <Link href={`/leaderboard/${year}`}>{year}</Link>
                </Button>
              ))
            : null}
        </div>
        <div className="grid gap-4 md:grid-cols-1">
          <Table>
            <TableCaption className="text-left">
              <strong>Poeng</strong> er snittet av plasseringspoeng (seier =
              100, sist = 0, justert for antall spillere i kampen), trukket mot
              50 for spillere med få kamper. <strong>Seire</strong> viser seire
              / kamper, og hvor mange seire man kunne ventet på ren flaks.
              Gjennomsnitt er snittsum per kamp (lavest er best).
            </TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>#</TableHead>
                <TableHead>Spiller</TableHead>
                <TableHead>Poeng</TableHead>
                <TableHead>Seire</TableHead>
                <TableHead>Gjennomsnitt</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((player, index) => (
                <TableRow key={player._id}>
                  <TableCell className="font-bold mr-5 self-center">
                    {index + 1}
                  </TableCell>
                  <TableCell className="col-span-5 font-semibold self-center">
                    <Link as={`/players/${player._id}`} href="/players/[slug]">
                      {player.name}
                    </Link>
                    {index === 0 && " ⭐"}
                  </TableCell>
                  <TableCell className="col-span-2 self-center font-semibold">
                    {Math.round(player.rating)}
                    {player.provisional && (
                      <span className="ml-1 text-xs font-normal text-muted-foreground">
                        få kamper
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="col-span-2 self-center">
                    {player.wins} / {player.played}
                    <span className="ml-1 text-xs text-muted-foreground">
                      (forventet {player.expectedWins.toFixed(1)})
                    </span>
                  </TableCell>
                  <TableCell className="col-span-2 self-center">
                    {player.average}
                  </TableCell>

                  {/* <TableCell className="col-span-2 self-center">
                    <DynamicScoreAccumulatedAverageGraphplayerView
                  data={player.accumulatedAverages}
                />
                    </TableCell> */}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  )
}
