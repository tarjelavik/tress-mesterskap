"use client"

import Image from "next/image"
import Link from "next/link"
import { useLayoutEffect, useMemo, useRef, useState } from "react"
import { cn } from "@/components/lib/utils"
import { Button } from "@/components/ui/button"
import { cardForPosition, pipLayout } from "@/lib/cardRank"
import { urlForImage } from "@/lib/sanity.image"
import type { PlayerListItem } from "@/lib/types"
import {
  CARD_BOX,
  CARD_FACE,
  INDEX_BOTTOM,
  INDEX_TOP,
  NAME_BLOCK,
  PICTURE_FRAME,
} from "./card-layout"

/** Court-card art we have; the other cards get a large suit symbol instead. */
const ART: Partial<Record<string, string>> = {
  KS: "/KS.svg",
  KH: "/KH.svg",
  KD: "/KD.svg",
  KC: "/KC.svg",
  QS: "/QS.svg",
  QH: "/QH.svg",
  QD: "/QD.svg",
  QC: "/QC.svg",
  JS: "/JS.svg",
  JH: "/JH.svg",
  JD: "/JD.svg",
}

const SUITS = {
  S: { symbol: "♠", red: false },
  H: { symbol: "♥", red: true },
  D: { symbol: "♦", red: true },
  C: { symbol: "♣", red: false },
} as const

/** The rank and suit in a corner of the card. */
function Index({
  text,
  suit,
  className,
}: {
  text: string
  suit: (typeof SUITS)[keyof typeof SUITS]
  className?: string
}) {
  return (
    <div
      className={cn(
        "absolute flex flex-col items-center font-serif leading-none font-bold",
        suit.red ? "text-red-600" : "text-neutral-900",
        className,
      )}
    >
      <span className="text-[11cqw]">{text}</span>
      <span className="-mt-[1cqw] text-[16cqw]">{suit.symbol}</span>
    </div>
  )
}

type SortKey = "ranking" | "name"

const SORTS: { key: SortKey; label: string }[] = [
  { key: "ranking", label: "Plassering" },
  { key: "name", label: "Navn" },
]

export default function Players({
  players,
  positions,
  records,
}: {
  players: PlayerListItem[]
  /** Each player's place in the deck (0 = ace of spades), by rating. */
  positions: Record<string, number>
  /** Wins and games played per player, as counted for the leaderboard. */
  records: Record<string, { wins: number; games: number }>
}) {
  const [sort, setSort] = useState<SortKey>("ranking")
  const gridEl = useRef<HTMLElement | null>(null)
  const cardEls = useRef(new Map<string, HTMLElement>())
  // Where every card was before the last change of sort (viewport coordinates).
  const before = useRef<Map<string, DOMRect> | null>(null)

  const changeSort = (next: SortKey) => {
    if (next === sort) return
    // Stop a shuffle in progress, so the cards are measured where they really are.
    for (const el of cardEls.current.values()) {
      for (const animation of el.getAnimations()) animation.cancel()
    }
    before.current = new Map(
      [...cardEls.current].map(([id, el]) => [id, el.getBoundingClientRect()]),
    )
    setSort(next)
  }

  // The cards are gathered in a pile, shuffled and dealt out in the new order.
  // Each card gets one animation, made with FLIP: the card sits in its new place
  // and the animation starts from where it was. Skipped when the visitor
  // prefers less motion.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs once per change of sort
  useLayoutEffect(() => {
    const from = before.current
    before.current = null
    const grid = gridEl.current
    if (!from || !grid) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    const height = window.innerHeight
    const onScreen = (r: DOMRect) => r.bottom > 0 && r.top < height
    const moving = [...cardEls.current]
      .flatMap(([id, el]) => {
        const start = from.get(id)
        const end = el.getBoundingClientRect()
        if (!start || (!onScreen(start) && !onScreen(end))) return []
        return [{ el, start, end }]
      })
      // Dealt in the new order: left to right, top to bottom.
      .sort((a, b) => a.end.top - b.end.top || a.end.left - b.end.left)
    if (moving.length < 2) return

    // The pile sits in the middle of the part of the grid that is on screen.
    const area = grid.getBoundingClientRect()
    const pileX = area.left + area.width / 2
    const pileTop = Math.max(area.top, 0)
    const pileY = (pileTop + Math.min(area.bottom, height)) / 2

    const count = moving.length
    const wobble = (i: number, salt: number) => Math.sin(i * 12.9898 + salt) // -1..1
    moving.forEach(({ el, start, end }, i) => {
      const centre = (r: DOMRect) => ({
        x: r.left + r.width / 2,
        y: r.top + r.height / 2,
      })
      const to = centre(end)
      const at = (x: number, y: number, turn: number) =>
        `translate(${x - to.x}px, ${y - to.y}px) rotate(${turn}deg)`
      // A little mess in the pile, and the two halves of the deck for the riffle.
      const px = pileX + wobble(i, 1) * 8
      const py = pileY + wobble(i, 2) * 8
      const turn = wobble(i, 3) * 7
      // Four stacks: the first riffle uses two of them, the last riffle the other two.
      const stack = i % 4
      const riffle = (stacks: [number, number], spread: number) => {
        const side = stack === stacks[0] ? -1 : stack === stacks[1] ? 1 : 0
        return side
          ? at(px + side * spread, py - side * 6, turn + side * 6)
          : at(px, py, turn)
      }

      const first = centre(start)
      // Cards leave the pile one after the other, the best card first.
      const leaves = 0.62 + (0.26 * i) / (count - 1)
      const lands = leaves + 0.12
      const ease = "cubic-bezier(0.45, 0, 0.2, 1)"
      const z = count - i

      el.animate(
        [
          { offset: 0, transform: at(first.x, first.y, 0), zIndex: z },
          { offset: 0.22, transform: at(px, py, turn), zIndex: z },
          { offset: 0.31, transform: riffle([0, 1], 85), zIndex: z },
          { offset: 0.4, transform: at(px, py, -turn), zIndex: z },
          { offset: 0.49, transform: riffle([2, 3], 85), zIndex: z },
          { offset: 0.58, transform: at(px, py, turn), zIndex: z },
          { offset: leaves, transform: at(px, py, turn), zIndex: z },
          { offset: lands, transform: at(to.x, to.y, 0), zIndex: z },
          { offset: 1, transform: at(to.x, to.y, 0), zIndex: z },
        ].map((frame) => ({ ...frame, easing: ease })),
        { duration: 2000, fill: "backwards" },
      )
    })
  }, [sort])

  const sorted = useMemo(
    () =>
      [...players].sort((a, b) =>
        sort === "name"
          ? (a.name ?? "").localeCompare(b.name ?? "", "nb")
          : (positions[a._id] ?? 0) - (positions[b._id] ?? 0),
      ),
    [players, positions, sort],
  )

  return (
    // Columns follow the width of this area (so the sidebar is accounted for), not the window.
    <div className="@container flex flex-col gap-6">
      <fieldset className="flex min-w-0 items-center gap-3 border-0 p-0">
        <legend className="sr-only">Sorter etter</legend>
        <span aria-hidden="true" className="text-sm text-muted-foreground">
          Sorter etter
        </span>
        <div className="inline-flex gap-1 rounded-lg bg-muted p-1">
          {SORTS.map(({ key, label }) => (
            <Button
              key={key}
              type="button"
              size="sm"
              variant={sort === key ? "default" : "ghost"}
              aria-pressed={sort === key}
              onClick={() => changeSort(key)}
            >
              {label}
            </Button>
          ))}
        </div>
      </fieldset>
      <section
        ref={gridEl}
        className="grid grid-cols-1 gap-5 @min-[340px]:grid-cols-2 @min-[520px]:grid-cols-3 @min-[700px]:grid-cols-4 @min-[900px]:grid-cols-5"
      >
        {sorted.map((player, position) => {
          // The first rows are above the fold; lazy-loading them hurts LCP.
          const loading = position < 10 ? "eager" : "lazy"
          // The card is the player's place in the ranking: ace of spades for the best.
          const card = cardForPosition(positions[player._id] ?? 0)
          const suit = SUITS[card.suit]
          const record = records[player._id]
          const art = ART[`${card.rank}${card.suit}`]
          // A court card we have no art for (the jack of clubs) gets one big pip.
          const pips = pipLayout(card.rank)
          const bigPip = card.rank === "A" || pips.length === 0
          return (
            <Link
              key={player._id}
              ref={(el) => {
                if (el) cardEls.current.set(player._id, el)
                else cardEls.current.delete(player._id)
              }}
              href={`/players/${player._id}`}
              className={CARD_BOX}
              aria-label={
                record
                  ? `${player.name}, ${record.wins} seire på ${record.games} spill`
                  : `${player.name}, ingen spill`
              }
            >
              {/* A real card is 63 × 88 mm: 5 : 7. It stays light in dark mode, like paper. */}
              <div
                className={cn(
                  CARD_FACE,
                  "transition-all duration-200 group-hover:-translate-y-1 group-hover:shadow-[0_2px_4px_rgba(0,0,0,0.12),0_14px_24px_-8px_rgba(0,0,0,0.35)]",
                )}
              >
                <Index text={card.rank} suit={suit} className={INDEX_TOP} />
                <Index text={card.rank} suit={suit} className={INDEX_BOTTOM} />

                {/* The framed picture, like the court on a face card */}
                <div
                  className={cn(
                    PICTURE_FRAME,
                    (player.mainRepresentation || art) &&
                      "overflow-hidden bg-white",
                  )}
                >
                  {player.mainRepresentation ? (
                    <Image
                      src={urlForImage(player.mainRepresentation)
                        .width(420)
                        .height(560)
                        .fit("crop")
                        .url()}
                      alt={player.name ?? ""}
                      fill
                      loading={loading}
                      sizes="(min-width: 1280px) 12vw, (min-width: 768px) 20vw, 40vw"
                      className="border border-neutral-800 object-cover"
                    />
                  ) : art ? (
                    <Image
                      src={art}
                      alt=""
                      fill
                      loading={loading}
                      sizes="200px"
                      className="object-fill"
                    />
                  ) : (
                    // Number cards and aces: the pips, laid out like a real deck.
                    (pips.length > 0
                      ? pips
                      : [{ x: 0.5 as const, y: 0.5 }]
                    ).map((pip) => (
                      <span
                        key={`${pip.x}-${pip.y}`}
                        aria-hidden="true"
                        className={cn(
                          "absolute -translate-x-1/2 -translate-y-1/2 font-serif leading-none",
                          bigPip ? "text-[50cqw]" : "text-[31cqw]",
                          pip.y > 0.5 && "rotate-180",
                          suit.red ? "text-red-600" : "text-neutral-900",
                        )}
                        style={{
                          left: `${13 + pip.x * 74}%`,
                          top: `${7 + pip.y * 86}%`,
                        }}
                      >
                        {suit.symbol}
                      </span>
                    ))
                  )}
                </div>

                <div className={NAME_BLOCK}>
                  <div className="line-clamp-2 text-[5.8cqw] leading-[1.1] font-semibold">
                    {player.name}
                  </div>
                  <div className="mt-[1.5cqw] text-[6.4cqw] leading-none text-neutral-600">
                    {record ? (
                      <>
                        <span className="font-bold text-neutral-900">
                          {record.wins}
                        </span>{" "}
                        seire av {record.games}
                      </>
                    ) : (
                      "Ingen spill"
                    )}
                  </div>
                </div>
              </div>
            </Link>
          )
        })}
      </section>
    </div>
  )
}
