import Image from "next/image"
import Link from "next/link"
import PlayerPhoto from "@/app/(frontend)/_components/player-photo"
import { urlForImage } from "@/lib/sanity.image"
import type { PlayerListItem } from "@/lib/types"

const CARDS = [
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

/** A stable playing card per player, so it doesn't change on every render. */
function cardFor(id: string) {
  let hash = 0
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return CARDS[hash % CARDS.length]
}

export default function Players({ players }: { players: PlayerListItem[] }) {
  return (
    <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
      {players.map((player) => (
        <Link
          key={player._id}
          href={`/players/${player._id}`}
          className="group flex flex-col overflow-hidden rounded-xl border bg-card transition-colors hover:border-foreground/30"
        >
          <div className="relative aspect-[4/5] bg-muted">
            {player.mainRepresentation ? (
              <Image
                src={urlForImage(player.mainRepresentation)
                  .width(480)
                  .height(600)
                  .fit("crop")
                  .url()}
                alt={player.name ?? ""}
                fill
                sizes="(min-width: 1280px) 16vw, (min-width: 768px) 25vw, 50vw"
                className="object-cover"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center p-6">
                <Image
                  src={cardFor(player._id)}
                  alt=""
                  fill
                  sizes="200px"
                  className="object-contain p-6 opacity-80 dark:invert"
                />
              </div>
            )}
          </div>
          <div className="flex items-center gap-3 p-3">
            <PlayerPhoto
              name={player.name}
              image={player.mainRepresentation}
              size={28}
            />
            <div className="min-w-0">
              <div className="truncate text-sm font-medium">{player.name}</div>
              <div className="text-xs text-muted-foreground">
                {player.games} spill
              </div>
            </div>
          </div>
        </Link>
      ))}
    </section>
  )
}
