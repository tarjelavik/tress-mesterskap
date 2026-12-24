import { format, parseISO } from "date-fns"
import { nb } from "date-fns/locale"
import type { Metadata } from "next"
import dynamic from "next/dynamic"
import Image from "next/image"
import { Suspense } from "react"
import StatCard from "@/components/stat-card"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { getPlayer } from "@/lib/api"
import { getPlayerAverageScore } from "@/lib/functions"
import {
  getBestAndWorstGame,
  getRoundAverages,
  getRoundStrengths,
} from "@/lib/playerStats"
import { getPlayerRating } from "@/lib/rating"
import { urlForImage } from "@/lib/sanity.image"

const DynamicScoreGraph = dynamic(() => import("@/components/score-graph"))
const DynamicRoundComparisonGraph = dynamic(
  () => import("@/components/round-comparison-graph"),
)
const DynamicAccumulatedAverageGraph = dynamic(
  () => import("@/components/score-accumulated-average-graph"),
)

export const metadata: Metadata = {
  title: "Spillere",
  description:
    "Liste over alle tress-spillerne som har deltatt i VM i tress (på Vaksdal).",
}

const formatDate = (date: string | null) =>
  date ? format(parseISO(date), "d. MMM yyyy", { locale: nb }) : ""

/** Fewer games than this and the round averages are mostly noise. */
const MIN_GAMES_FOR_COMPARISON = 5

const points = (value: number) => Math.abs(Math.round(value * 10) / 10)

export default async function PlayerPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const data = await getPlayer(id)
  const player = data[0]

  const rating = getPlayerRating(player._id, player.games)
  const average = getPlayerAverageScore(player._id, player.games)
  const extremes = getBestAndWorstGame(player._id, player.games)
  const rounds = getRoundAverages(player._id, player.games)
  const strengths = getRoundStrengths(rounds)

  return (
    <div className="flex-col flex">
      <div className="flex-1 space-y-6 p-8 pt-0">
        <div className="flex items-center gap-5">
          {player.mainRepresentation && (
            <Image
              src={urlForImage(player.mainRepresentation)
                .width(192)
                .height(192)
                .fit("crop")
                .url()}
              alt={player.name ?? ""}
              width={96}
              height={96}
              className="size-24 shrink-0 rounded-full object-cover shadow-md ring-2 ring-border"
              priority
            />
          )}
          <div className="space-y-1 min-w-0">
            <h2 className="text-3xl font-bold tracking-tight">{player.name}</h2>
            {player.description && (
              <p className="text-sm text-muted-foreground">
                {player.description}
              </p>
            )}
            {rating.provisional && (
              <Badge variant="secondary">Få kamper så langt</Badge>
            )}
          </div>
        </div>

        <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Poeng"
            value={Math.round(rating.rating)}
            hint="0–100, snitt av plasseringspoeng"
          />
          <StatCard
            title="Seire"
            value={
              <>
                {rating.wins}
                <span className="text-lg font-normal text-muted-foreground">
                  {" "}
                  av {rating.games}
                </span>
              </>
            }
            hint={`Forventet ${rating.expectedWins.toFixed(1)} på ren flaks`}
          />
          <StatCard
            title="Gjennomsnitt"
            value={average}
            hint="Snittsum per kamp, lavest er best"
          />
          {extremes && (
            <StatCard
              title="Beste kamp"
              value={extremes.best.total}
              hint={
                rating.games > 1
                  ? `${formatDate(extremes.best.gameStart)} · dårligst ${extremes.worst.total}`
                  : formatDate(extremes.best.gameStart)
              }
            />
          )}
        </div>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              Resultat per runde
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              {strengths && rounds.games >= MIN_GAMES_FOR_COMPARISON
                ? `Best i «${strengths.strongest.name}» (${points(strengths.strongest.difference)} bedre enn motspillerne), svakest i «${strengths.weakest.name}» (${points(strengths.weakest.difference)} ${strengths.weakest.difference > 0 ? "dårligere" : "bedre"}). Basert på ${rounds.games} kamper.`
                : `For få kamper til å si noe om styrker og svakheter ennå (${rounds.games} av ${MIN_GAMES_FOR_COMPARISON}).`}
            </p>
          </CardHeader>
          <CardContent>
            <Suspense>
              <DynamicRoundComparisonGraph
                playerName={player.name ?? "Spilleren"}
                player={rounds.player}
                field={rounds.field}
              />
            </Suspense>
          </CardContent>
        </Card>

        <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Resultat per spill
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Suspense>
                <DynamicScoreGraph player={player._id} games={player.games} />
              </Suspense>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Utvikling av gjennomsnittet
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Suspense>
                <DynamicAccumulatedAverageGraph
                  player={player._id}
                  games={player.games}
                />
              </Suspense>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
