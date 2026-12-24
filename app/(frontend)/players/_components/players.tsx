import initials from "initials"
import Image from "next/image"
import Link from "next/link"
import { cn } from "@/components/lib/utils"
import { urlForImage } from "@/lib/sanity.image"
import type { PlayerListItem } from "@/lib/types"

const FACE_CARDS = [
  "/KH.svg",
  "/KD.svg",
  "/KC.svg",
  "/KS.svg",
  "/JD.svg",
  "/JH.svg",
  "/JS.svg",
  "/QH.svg",
  "/QC.svg",
  "/QD.svg",
  "/QS.svg",
] as const

const SUITS = [
  { symbol: "♠", red: false },
  { symbol: "♥", red: true },
  { symbol: "♦", red: true },
  { symbol: "♣", red: false },
] as const

/** A stable number per player, so their card never changes between renders. */
function hashOf(id: string) {
  let hash = 0
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return hash
}

/** The rank and suit in a corner of the card. */
function Index({
  text,
  suit,
  className,
}: {
  text: string
  suit: (typeof SUITS)[number]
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

export default function Players({ players }: { players: PlayerListItem[] }) {
  return (
    // Columns follow the width of this area (so the sidebar is accounted for), not the window.
    <div className="@container">
      <section className="grid grid-cols-1 gap-5 @min-[340px]:grid-cols-2 @min-[520px]:grid-cols-3 @min-[700px]:grid-cols-4 @min-[900px]:grid-cols-5">
        {players.map((player, position) => {
          // The first rows are above the fold; lazy-loading them hurts LCP.
          const loading = position < 10 ? "eager" : "lazy"
          const hash = hashOf(player._id)
          const suit = SUITS[hash % SUITS.length]
          const index = initials(player.name ?? "").charAt(0) || "?"
          return (
            <Link
              key={player._id}
              href={`/players/${player._id}`}
              className="@container group mx-auto block w-full max-w-[17rem] min-[380px]:max-w-none"
              aria-label={`${player.name}, ${player.games} spill`}
            >
              {/* A real card is 63 × 88 mm: 5 : 7. It stays light in dark mode, like paper. */}
              <div className="relative aspect-[5/7] overflow-hidden rounded-[6cqw] border border-neutral-300 bg-[#fbfaf6] text-neutral-900 shadow-[0_1px_2px_rgba(0,0,0,0.12),0_6px_14px_-6px_rgba(0,0,0,0.25)] transition-all duration-200 group-hover:-translate-y-1 group-hover:shadow-[0_2px_4px_rgba(0,0,0,0.12),0_14px_24px_-8px_rgba(0,0,0,0.35)]">
                <Index
                  text={index}
                  suit={suit}
                  className="top-[5cqw] left-[4.5cqw]"
                />
                <Index
                  text={index}
                  suit={suit}
                  className="right-[4.5cqw] bottom-[5cqw] rotate-180"
                />

                {/* The framed picture, like the court on a face card */}
                <div className="absolute inset-x-[18.5cqw] top-[13cqw] bottom-[29cqw] overflow-hidden bg-white">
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
                  ) : (
                    <Image
                      src={FACE_CARDS[hash % FACE_CARDS.length]}
                      alt=""
                      fill
                      loading={loading}
                      sizes="200px"
                      className="object-fill"
                    />
                  )}
                </div>

                <div className="absolute inset-x-[21cqw] bottom-[5cqw] text-center font-serif">
                  <div className="line-clamp-2 text-[5.8cqw] leading-[1.1] font-semibold">
                    {player.name}
                  </div>
                  <div className="mt-[1cqw] text-[4.2cqw] tracking-[0.15em] text-neutral-500 uppercase">
                    {player.games} spill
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
