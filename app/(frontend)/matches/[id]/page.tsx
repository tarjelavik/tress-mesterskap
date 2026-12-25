import { ArrowLeft } from "lucide-react"
import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import PlayerPhoto from "@/app/(frontend)/_components/player-photo"
import FormattedDate from "@/components/date"
import { PageHeader, PageShell } from "@/components/page"
import StatCard from "@/components/stat-card"
import { Button } from "@/components/ui/button"
import { getMatch } from "@/lib/api"
import { rankRows } from "@/lib/matchTable"
import { urlForImage } from "@/lib/sanity.image"
import MatchTable from "../_components/match-table"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const [match] = await getMatch(id)
  return { title: match?.name ?? "Spill" }
}

export default async function MatchPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const [match] = await getMatch(id)
  if (!match) notFound()

  const rows = rankRows((match.results ?? []).filter((r) => r?.player?._id))
  const winners = rows.filter((row) => row.result.isWinner)
  const lowest = rows[0]?.total
  const highest = rows[rows.length - 1]?.total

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
          <Button asChild variant="outline" size="sm">
            <Link href="/matches">
              <ArrowLeft className="size-4" />
              Alle spill
            </Link>
          </Button>
        }
      />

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
          <StatCard title="Laveste sum" value={lowest} />
          <StatCard title="Høyeste sum" value={highest} />
        </div>
      )}

      <MatchTable data={match.results} />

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
    </PageShell>
  )
}
