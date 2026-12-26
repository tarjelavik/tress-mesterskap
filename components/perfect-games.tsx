import { format, parseISO } from "date-fns"
import { nb } from "date-fns/locale"
import Link from "next/link"
import { cn } from "@/components/lib/utils"
import { type PerfectGame, ROUND_NAMES } from "@/lib/playerStats"

const COUNT_WORDS = ["", "ett", "to", "tre", "fire", "fem", "seks"]

/** Five gold coins with a zero in each, one per round of a perfect game. */
function Coins({ large = false }: { large?: boolean }) {
  return (
    <span
      className={cn("flex shrink-0", large ? "gap-2" : "gap-1")}
      role="img"
      aria-label="Null i alle runder"
    >
      {ROUND_NAMES.map((round) => (
        <span
          key={round}
          className={cn(
            "flex items-center justify-center rounded-full bg-linear-to-br from-amber-200 to-amber-500 font-bold text-amber-950 shadow-sm ring-1 ring-amber-600/40 dark:from-amber-300 dark:to-amber-600",
            large ? "size-11 text-lg" : "size-7 text-xs",
          )}
        >
          0
        </span>
      ))}
    </span>
  )
}

/**
 * A player's perfect games (zero in every round), each linking to its match.
 * Shown instead of a plain stat because it is the best thing that can happen.
 */
export default function PerfectGames({
  games,
  playerName,
}: {
  games: readonly PerfectGame[]
  playerName: string
}) {
  if (games.length === 0) return null
  const many = games.length > 1

  const [only] = games
  const date = (game: PerfectGame) =>
    game.gameStart
      ? format(parseISO(game.gameStart), "d. MMMM yyyy", { locale: nb })
      : ""
  const frame =
    "relative overflow-hidden rounded-xl border border-amber-400/60 bg-linear-to-br from-amber-50 via-card to-card shadow-sm dark:border-amber-500/40 dark:from-amber-500/10"
  const eyebrow =
    "text-xs font-semibold tracking-[0.2em] text-amber-700 uppercase dark:text-amber-300"

  if (!many) {
    return (
      <section className={cn(frame, "space-y-5 px-5 py-6 sm:px-6")}>
        <div className="space-y-1">
          <p className={eyebrow}>★ Perfekt spill</p>
          <h2 className="text-2xl font-semibold tracking-tight text-balance">
            {playerName} tok ingen tress {date(only)}
          </h2>
          <p className="text-sm text-muted-foreground">
            Null poeng i alle fem runder
            {only.opponentTotals.length > 0 &&
              `, mot ${only.opponentTotals.join(", ")} poeng hos de andre`}
            .
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
          <Coins large />
          <Link
            href={`/matches/${only.id}`}
            className="rounded-md bg-amber-400 px-4 py-2 text-sm font-medium text-amber-950 shadow-sm hover:bg-amber-300"
          >
            Se kampen
            {only.name ? ` · ${only.name}` : ""} →
          </Link>
        </div>
      </section>
    )
  }

  return (
    <section className={frame}>
      <div className="space-y-1 px-5 pt-5 pb-3 sm:px-6">
        <p className={eyebrow}>★ Perfekte spill</p>
        <h2 className="text-xl font-semibold tracking-tight text-balance">
          {playerName} har spilt {COUNT_WORDS[games.length] ?? games.length}{" "}
          perfekte spill
        </h2>
        <p className="text-sm text-muted-foreground">
          Null poeng i alle fem runder, uten å ta en eneste tress.
        </p>
      </div>
      <ul className="divide-y divide-amber-400/30 px-2 pb-2 sm:px-3">
        {games.map((game) => (
          <li key={game.id}>
            <Link
              href={`/matches/${game.id}`}
              className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg px-3 py-3 hover:bg-amber-400/10"
            >
              <Coins />
              <span className="min-w-0 flex-1 basis-40">
                <span className="block truncate text-sm font-medium">
                  {game.name}
                </span>
                <span className="block text-xs text-muted-foreground">
                  {date(game)}
                  {game.opponentTotals.length > 0 &&
                    ` · motspillere: ${game.opponentTotals.join(", ")}`}
                </span>
              </span>
              <span className="text-xs font-medium text-amber-700 dark:text-amber-300">
                Se kampen →
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
