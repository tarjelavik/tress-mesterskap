import { format, parseISO } from "date-fns"
import { nb } from "date-fns/locale"
import type { Metadata } from "next"
import dynamic from "next/dynamic"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Suspense } from "react"
import { PageShell } from "@/components/page"
import PerfectGames from "@/components/perfect-games"
import StatCard from "@/components/stat-card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { getPlayer } from "@/lib/api"
import { getPlayerAverageScore } from "@/lib/functions"
import {
  getBestAndWorstGame,
  getGameSeries,
  getPerfectGames,
  getPlacementCounts,
  getRoundAverages,
  getRoundStrengths,
  getSeriesYears,
} from "@/lib/playerStats"
import { formatExpectedWins, formatRating, getPlayerRating } from "@/lib/rating"
import { urlForImage } from "@/lib/sanity.image"

const DynamicProgressGraph = dynamic(
  () => import("@/components/player-progress-graph"),
)
const DynamicRoundRadarGraph = dynamic(
  () => import("@/components/round-radar-graph"),
)
const DynamicPlacementGraph = dynamic(
  () => import("@/components/placement-graph"),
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

/** How many of the player's latest games to list on the page. */
const RECENT_GAMES = 10

const points = (value: number) => Math.abs(Math.round(value * 10) / 10)

export default async function PlayerPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const data = await getPlayer(id)
  const player = data[0]
  if (!player) notFound()

  const rating = getPlayerRating(player._id, player.games)
  const average = getPlayerAverageScore(player._id, player.games)
  const extremes = getBestAndWorstGame(player._id, player.games)
  const rounds = getRoundAverages(player._id, player.games)
  const strengths = getRoundStrengths(rounds)
  const series = getGameSeries(player._id, player.games)
  const perfectGames = getPerfectGames(player._id, player.games)
  const placements = getPlacementCounts(series)
  const hasPlacements = placements.some((count) => count > 0)
  const hasYears = getSeriesYears(series).length > 1

  return (
    <PageShell>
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
            preload
          />
        )}
        <div className="space-y-1 min-w-0">
          <h1 className="text-3xl font-semibold tracking-tight">
            {player.name}
          </h1>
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
          value={formatRating(rating.rating)}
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
          hint={`Ren flaks ville gitt ${formatExpectedWins(rating.expectedWins)} seire`}
        />
        <StatCard
          title="Gjennomsnitt"
          value={average}
          hint="Snittsum per kamp, lavest er best"
        />
        {extremes &&
          (perfectGames.length > 0 ? (
            <StatCard
              title="Dårligste kamp"
              value={extremes.worst.total}
              hint={formatDate(extremes.worst.gameStart)}
            />
          ) : (
            <StatCard
              title="Beste kamp"
              value={extremes.best.total}
              hint={
                rating.games > 1
                  ? `${formatDate(extremes.best.gameStart)} · dårligst ${extremes.worst.total}`
                  : formatDate(extremes.best.gameStart)
              }
            />
          ))}
      </div>

      <PerfectGames
        games={perfectGames}
        playerName={player.name ?? "Spilleren"}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="min-w-0">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">
              Resultat per runde
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              {strengths && rounds.games >= MIN_GAMES_FOR_COMPARISON
                ? `Best i «${strengths.strongest.name}» (${points(strengths.strongest.difference)} bedre enn motspillerne), svakest i «${strengths.weakest.name}» (${points(strengths.weakest.difference)} ${strengths.weakest.difference > 0 ? "dårligere" : "bedre"}). Basert på ${rounds.games} kamper.`
                : `For få kamper til å si noe om styrker og svakheter ennå (${rounds.games} av ${MIN_GAMES_FOR_COMPARISON}).`}
            </p>
          </CardHeader>
          {rounds.games >= MIN_GAMES_FOR_COMPARISON && (
            <CardContent>
              <Suspense fallback={<Skeleton className="h-[320px] w-full" />}>
                <DynamicRoundRadarGraph
                  playerName={player.name ?? "Spilleren"}
                  player={rounds.player}
                  field={rounds.field}
                />
              </Suspense>
            </CardContent>
          )}
        </Card>

        {hasPlacements && (
          <Card className="min-w-0">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold">
                Plasseringer
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Hvor ofte {player.name} kom på hver plass. Seirene er grønne.
              </p>
            </CardHeader>
            <CardContent>
              <Suspense fallback={<Skeleton className="h-[320px] w-full" />}>
                <DynamicPlacementGraph counts={placements} />
              </Suspense>
            </CardContent>
          </Card>
        )}
      </div>

      {series.length >= 2 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">
              Utvikling over tid
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Hver prikk er en kamp (grønn når den ble vunnet). Faller linjen
              går det bedre.
            </p>
          </CardHeader>
          <CardContent>
            <Suspense
              fallback={
                <div className="space-y-4">
                  <Skeleton
                    className={hasYears ? "h-9 w-[130px]" : "h-8 w-56"}
                  />
                  <Skeleton className="h-[320px] w-full sm:h-[420px]" />
                </div>
              }
            >
              <DynamicProgressGraph games={series} />
            </Suspense>
          </CardContent>
        </Card>
      )}

      {series.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Spill</CardTitle>
            <p className="text-sm text-muted-foreground">
              De {Math.min(RECENT_GAMES, series.length)} siste av{" "}
              {series.length} spill.
            </p>
          </CardHeader>
          <CardContent className="space-y-3">
            <ul className="divide-y">
              {[...series]
                .reverse()
                .slice(0, RECENT_GAMES)
                .map((game) => (
                  <li key={game.id}>
                    <Link
                      href={`/matches/${game.id}`}
                      className="flex items-center gap-3 py-3 text-sm hover:bg-muted/40"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium">
                          {game.name}
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          {formatDate(game.gameStart)}
                        </span>
                      </span>
                      <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                        {game.placement}. av {game.players}
                      </span>
                      <span className="w-12 shrink-0 text-right font-semibold tabular-nums">
                        {game.total}
                      </span>
                      <span className="w-5 shrink-0 text-center">
                        {game.isWinner && (
                          <span role="img" aria-label="vinner">
                            ⭐
                          </span>
                        )}
                      </span>
                    </Link>
                  </li>
                ))}
            </ul>
            <Button asChild variant="outline" size="sm">
              <Link href={`/matches?player=${player._id}`}>
                Alle spill med {player.name}
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </PageShell>
  )
}
