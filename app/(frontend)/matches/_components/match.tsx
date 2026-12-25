import Image from "next/image"
import Link from "next/link"
import FormattedDate from "@/components/date"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { urlForImage } from "@/lib/sanity.image"
import type { MatchData } from "@/lib/types"
import MatchTable from "./match-table"

export default function Match({
  match,
  link = true,
}: {
  match: MatchData
  /** Off for live games: they are unpublished drafts and have no page yet. */
  link?: boolean
}) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-xl leading-snug">
          {link ? (
            <Link
              href={`/matches/${match._id}`}
              className="hover:underline underline-offset-4"
            >
              {match.name}
            </Link>
          ) : (
            match.name
          )}
        </CardTitle>
        {match.gameStart && (
          <p className="text-xs text-muted-foreground">
            <FormattedDate dateString={match.gameStart} />
          </p>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {match.results && match.results.length > 0 && (
          <MatchTable data={match.results} />
        )}

        {match.mainRepresentation && match._type === "match" && (
          <Image
            alt={match.name ?? "Match"}
            src={urlForImage(match.mainRepresentation)
              .height(200)
              .width(500)
              .url()}
            className="w-full rounded-lg object-cover object-center shadow-md"
            width={500}
            height={200}
          />
        )}
      </CardContent>
    </Card>
  )
}
