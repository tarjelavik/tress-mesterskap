import { ArrowLeft, ArrowRight, Trophy } from "lucide-react"
import type { Metadata } from "next"
import dynamic from "next/dynamic"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Suspense } from "react"
import PlayerPhoto from "@/app/(frontend)/_components/player-photo"
import FormattedDate from "@/components/date"
import { PageHeader, PageShell } from "@/components/page"
import ShareButton from "@/components/share-button"
import StatCard from "@/components/stat-card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { getMatchDetail } from "@/lib/api"
import { cumulativeScores, rankRows, roundWinners } from "@/lib/matchTable"
import { ROUND_NAMES } from "@/lib/playerStats"
import { urlForImage } from "@/lib/sanity.image"
import MatchTable from "../_components/match-table"

const DynamicRaceGraph = dynamic(() => import("@/components/match-race-graph"))

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const [match] = await getMatchDetail(id)
  return { title: match?.name ?? "Spill" }
}

export default async function MatchPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const [match] = await getMatchDetail(id)
  if (!match) notFound()

  const results = (match.results ?? []).filter((r) => r?.player?._id)
  const rows = rankRows(results)
  const winners = rows.filter((row) => row.result.isWinner)
  const rounds = roundWinners(rows)
  const hasRounds = rows.some((row) => row.total > 0)
  const nameOf = (index: number) => rows[index]?.result.player?.name ?? "?"
  // Colours follow the order the players were entered in, not how they finished.
  const race = results.map((result) => ({
    name: result.player?.name ?? "Ukjent spiller",
    totals: cumulativeScores(
      rows.find((row) => row.result === result)?.scores ?? [],
    ),
  }))

  return (
    <PageShell>
      <PageHeader
        title={match.name}
        description={
          match.gameStart ? (
            <FormattedDate dateString={match.gameStart} />
          ) : null
        }
        actions={
          <div className="flex gap-2">
            <ShareButton title={match.name ?? "Spill"} />
            <Button asChild variant="outline" size="sm">
              <Link href="/matches">
                <ArrowLeft className="size-4" />
                Alle spill
              </Link>
            </Button>
          </div>
        }
      />

      {match.tournaments && match.tournaments.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <Trophy className="size-4" />
          {match.tournaments.map((tournament) => (
            <Link key={tournament._id} href={`/tournaments/${tournament._id}`}>
              <Badge variant="secondary" className="hover:bg-secondary/70">
                {tournament.name}
              </Badge>
            </Link>
          ))}
        </div>
      )}

      {rows.length > 0 && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="col-span-2 lg:col-span-1">
            <StatCard
              title={winners.length > 1 ? "Vinnere" : "Vinner"}
              value={
                <span className="flex items-center gap-2 text-xl">
                  {winners[0] && (
                    <PlayerPhoto
                      name={winners[0].result.player?.name ?? null}
                      image={winners[0].result.player?.mainRepresentation}
                      size={32}
                    />
                  )}
                  <span className="min-w-0 truncate">
                    {winners.length > 0
                      ? winners.map((w) => w.result.player?.name).join(", ")
                      : "–"}
                  </span>
                </span>
              }
              hint={winners[0] ? `${winners[0].total} poeng` : undefined}
            />
          </div>
          <StatCard title="Spillere" value={rows.length} />
          <StatCard title="Laveste sum" value={rows[0]?.total} />
          <StatCard title="Høyeste sum" value={rows[rows.length - 1]?.total} />
        </div>
      )}

      <MatchTable data={match.results} />

      {hasRounds && (
        <section className="space-y-3">
          <h2 className="text-xl font-semibold tracking-tight">Rundene</h2>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
            {ROUND_NAMES.map((name, round) => (
              <div
                key={name}
                className="space-y-1 rounded-xl border bg-card p-4"
              >
                <div className="text-xs tracking-wider text-muted-foreground uppercase">
                  {round + 1}. {name}
                </div>
                <div className="text-sm font-medium">
                  {rounds[round]?.length
                    ? rounds[round].map(nameOf).join(", ")
                    : "Ingen vinner"}
                </div>
                {rounds[round]?.length ? (
                  <div className="text-xs text-muted-foreground tabular-nums">
                    {rows[rounds[round][0]].scores[round]} poeng
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      )}

      {hasRounds && rows.length > 1 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">
              Slik gikk spillet
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Sum etter hver runde. Der linjene krysser hverandre, skiftet
              ledelsen.
            </p>
          </CardHeader>
          <CardContent>
            <Suspense
              fallback={<Skeleton className="h-[300px] w-full sm:h-[380px]" />}
            >
              <DynamicRaceGraph series={race} />
            </Suspense>
          </CardContent>
        </Card>
      )}

      {match.description && (
        <p className="max-w-2xl text-sm text-muted-foreground">
          {match.description}
        </p>
      )}

      {match.mainRepresentation && match._type === "match" && (
        <Image
          alt={match.name ?? "Spill"}
          src={urlForImage(match.mainRepresentation)
            .height(400)
            .width(1000)
            .url()}
          className="w-full max-w-3xl rounded-xl object-cover object-center"
          width={1000}
          height={400}
        />
      )}

      {(match.previous || match.next) && (
        <nav
          aria-label="Andre spill"
          className="grid grid-cols-1 gap-3 sm:grid-cols-2"
        >
          {match.previous ? (
            <Link
              href={`/matches/${match.previous._id}`}
              className="flex items-center gap-3 rounded-xl border bg-card p-4 transition-colors hover:border-foreground/30"
            >
              <ArrowLeft className="size-4 shrink-0 text-muted-foreground" />
              <span className="min-w-0">
                <span className="block text-xs text-muted-foreground">
                  Forrige spill
                </span>
                <span className="block truncate text-sm font-medium">
                  {match.previous.name}
                </span>
              </span>
            </Link>
          ) : (
            <span />
          )}
          {match.next && (
            <Link
              href={`/matches/${match.next._id}`}
              className="flex items-center justify-end gap-3 rounded-xl border bg-card p-4 text-right transition-colors hover:border-foreground/30"
            >
              <span className="min-w-0">
                <span className="block text-xs text-muted-foreground">
                  Neste spill
                </span>
                <span className="block truncate text-sm font-medium">
                  {match.next.name}
                </span>
              </span>
              <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
            </Link>
          )}
        </nav>
      )}
    </PageShell>
  )
}
