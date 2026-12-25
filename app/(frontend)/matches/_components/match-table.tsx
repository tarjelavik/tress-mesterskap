"use client"
import initials from "initials"
import { InfoIcon } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import {
  GiCard3Clubs,
  GiCard3Diamonds,
  GiCard3Spades,
  GiCard4Diamonds,
  GiCard5Clubs,
  GiCard5Diamonds,
  GiCard5Hearts,
  GiCard6Diamonds,
  GiCard7Diamonds,
  GiCard9Clubs,
  GiCard9Diamonds,
  GiCard9Hearts,
  GiCard10Clubs,
  GiCardJackClubs,
  GiCardQueenClubs,
} from "react-icons/gi"
import { cn } from "@/components/lib/utils"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { bestScorePerRound, MATCH_ROUNDS, rankRows } from "@/lib/matchTable"
import { urlForImage } from "@/lib/sanity.image"
import type { MatchResult } from "@/lib/types"

const CARD_ICONS = {
  GiCard10Clubs,
  GiCard3Clubs,
  GiCard3Diamonds,
  GiCard3Spades,
  GiCard4Diamonds,
  GiCard5Clubs,
  GiCard5Diamonds,
  GiCard5Hearts,
  GiCard6Diamonds,
  GiCard7Diamonds,
  GiCard9Clubs,
  GiCard9Diamonds,
  GiCard9Hearts,
  GiCardJackClubs,
  GiCardQueenClubs,
}

type CardId = keyof typeof CARD_ICONS
type CardRow = (CardId | "-1")[]

// Round card definitions
const roundCards: (CardRow[] | null)[] = [
  null, // Round 0 (empty)
  [
    ["GiCard5Diamonds", "GiCard5Clubs", "GiCard5Hearts"],
    ["GiCard9Diamonds", "GiCard9Clubs", "GiCard9Hearts"],
  ],
  [
    ["GiCard5Diamonds", "GiCard5Clubs", "GiCard5Hearts"],
    ["GiCard9Clubs", "GiCard10Clubs", "GiCardJackClubs", "GiCardQueenClubs"],
  ],
  [
    ["GiCard5Diamonds", "GiCard5Clubs", "GiCard5Hearts"],
    ["GiCard9Diamonds", "GiCard9Clubs", "GiCard9Hearts"],
    ["GiCard3Diamonds", "GiCard3Clubs", "GiCard3Spades"],
  ],
  [
    ["GiCard9Clubs", "GiCard10Clubs", "GiCardJackClubs", "GiCardQueenClubs"],
    [
      "GiCard4Diamonds",
      "GiCard5Diamonds",
      "GiCard6Diamonds",
      "GiCard7Diamonds",
    ],
  ],
  [
    ["GiCard5Diamonds", "GiCard5Clubs", "GiCard5Hearts"],
    ["GiCard9Diamonds", "GiCard9Clubs", "GiCard9Hearts"],
    ["GiCard9Clubs", "GiCard10Clubs", "GiCardJackClubs", "GiCardQueenClubs"],
    ["-1"],
  ],
]

function CardRows({
  rows,
  className,
}: {
  rows: CardRow[]
  className?: string
}) {
  const iconsSize = "22px"

  return (
    <div className={className}>
      {rows.map((row) => {
        const rowKey = row.join("-")

        // Handle special case for '-1' (round 5)
        if (row.length === 1 && row[0] === "-1") {
          return (
            <div
              key={rowKey}
              className="text-sm text-gray-600 dark:text-gray-400 mt-1"
            >
              +1
            </div>
          )
        }

        return (
          <div key={rowKey} className="flex">
            {row.map((id, iconIndex) => {
              if (id === "-1") return null
              const CardIcon = CARD_ICONS[id]
              return (
                <CardIcon
                  key={id}
                  size={iconsSize}
                  style={iconIndex > 0 ? { marginLeft: "-2px" } : {}}
                />
              )
            })}
          </div>
        )
      })}
    </div>
  )
}

function RoundHeader({ roundNumber }: { roundNumber: number }) {
  const cards = roundCards[roundNumber]

  if (!cards) {
    return <span>{roundNumber}</span>
  }

  return (
    <>
      {/* Card icons on md only (hidden on lg+) */}
      <CardRows rows={cards} className="hidden md:block lg:hidden" />

      {/* Number with info icon on sm and below, and on lg and above */}
      <div className="flex items-center justify-center gap-1 md:hidden lg:flex">
        <span className="font-semibold">{roundNumber}</span>
        <Popover>
          <PopoverTrigger asChild>
            <button
              type="button"
              aria-label={`Kort i runde ${roundNumber}`}
              className="inline-flex items-center justify-center rounded-full p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <InfoIcon className="h-3 w-3" />
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-3" align="center">
            <CardRows rows={cards} className="space-y-2" />
          </PopoverContent>
        </Popover>
      </div>
    </>
  )
}

function ScoreCell({
  score,
  isBest,
  outlined,
}: {
  score: number
  isBest: boolean
  outlined: boolean
}) {
  const isDiamond = score === 0
  const isHot = score >= 90

  return (
    <TableCell
      className={cn(
        "px-1 py-2 text-center",
        outlined &&
          "shadow-[inset_0_1px_0_0_var(--win),inset_0_-1px_0_0_var(--win)]",
      )}
    >
      <span
        className={cn(
          "inline-flex min-w-10 items-center justify-center gap-1 rounded-md px-1.5 py-0.5 text-sm tabular-nums",
          isDiamond &&
            "bg-emerald-100 text-emerald-900 dark:bg-emerald-900/30 dark:text-emerald-200",
          isHot &&
            "bg-red-100 text-red-900 dark:bg-red-900/30 dark:text-red-200",
          !isDiamond &&
            !isHot &&
            isBest &&
            "font-semibold text-emerald-700 dark:text-emerald-300",
        )}
      >
        {score}
        {isDiamond && (
          <span role="img" aria-label="null poeng">
            💎
          </span>
        )}
        {isHot && (
          <span role="img" aria-label="mange poeng">
            🔥
          </span>
        )}
      </span>
    </TableCell>
  )
}

export default function MatchTable({ data }: { data: MatchResult[] | null }) {
  // Results without a player can't be shown.
  const rows = rankRows((data ?? []).filter((result) => result?.player?._id))

  if (rows.length === 0) {
    return (
      <div className="w-full rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
        Ingen spillere er lagt til ennå.
      </div>
    )
  }

  const bestPerRound = bestScorePerRound(rows)

  return (
    <div className="w-full overflow-hidden rounded-lg border">
      <Table>
        <TableHeader>
          {/* One solid colour: a translucent one would be darker where the sticky cell overlaps the row. */}
          <TableRow className="bg-muted hover:bg-muted">
            <TableHead className="sticky left-0 z-10 bg-muted pl-3 text-center">
              Spiller
            </TableHead>
            {Array.from({ length: MATCH_ROUNDS }, (_, index) => index + 1).map(
              (roundNumber) => (
                <TableHead
                  key={`round-${roundNumber}`}
                  className="px-1 text-center"
                >
                  <RoundHeader roundNumber={roundNumber} />
                </TableHead>
              ),
            )}
            <TableHead className="pr-3 text-center">Totalt</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map(({ result, scores, total, placement }) => {
            const player = result.player
            const name = player?.name || "Ukjent spiller"
            // The winner is outlined in gold: a 1 px inset line on every cell, with the
            // first and last cell rounded, so the outline is one even rounded box.
            // (Rows can't have rounded borders, but cell shadows follow cell corners.)
            const win = Boolean(result.isWinner)
            const row = win
              ? "border-0 [--win:#fbbf24] hover:bg-transparent dark:[--win:#f59e0b]"
              : "hover:bg-transparent"

            return (
              <TableRow key={player?._id} className={row}>
                <TableCell
                  className={cn(
                    "sticky left-0 z-10 bg-card py-2 pl-3",
                    win &&
                      "rounded-l-lg shadow-[inset_1px_0_0_0_var(--win),inset_0_1px_0_0_var(--win),inset_0_-1px_0_0_var(--win)]",
                  )}
                >
                  <div className="flex items-center justify-center gap-3">
                    <span className="w-4 text-center text-xs tabular-nums text-muted-foreground">
                      {Math.ceil(placement)}
                    </span>
                    {player?.mainRepresentation ? (
                      <Image
                        alt=""
                        className="size-7 shrink-0 rounded-full object-cover"
                        src={urlForImage(player.mainRepresentation)
                          .height(56)
                          .width(56)
                          .url()}
                        width={28}
                        height={28}
                      />
                    ) : (
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-[10px] font-medium text-muted-foreground">
                        {initials(name)}
                      </span>
                    )}
                    <Link
                      href={`/players/${player?._id}`}
                      className="whitespace-nowrap font-medium hover:underline"
                    >
                      <span className="hidden sm:inline">{name}</span>
                      <span className="sm:hidden">{initials(name)}</span>
                    </Link>
                    {result.isWinner && (
                      <span role="img" aria-label="vinner">
                        ⭐
                      </span>
                    )}
                  </div>
                </TableCell>
                {scores.map((score, index) => (
                  <ScoreCell
                    // biome-ignore lint/suspicious/noArrayIndexKey: the round number is the identity
                    key={`${player?._id}-round-${index + 1}`}
                    score={score}
                    isBest={bestPerRound[index] === score}
                    outlined={win}
                  />
                ))}
                <TableCell
                  className={cn(
                    "pr-3 text-center text-base tabular-nums",
                    win
                      ? "rounded-r-lg font-bold shadow-[inset_-1px_0_0_0_var(--win),inset_0_1px_0_0_var(--win),inset_0_-1px_0_0_var(--win)]"
                      : "font-semibold",
                  )}
                >
                  {total}
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
