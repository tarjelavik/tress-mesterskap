import { getPlayerRating } from "@/lib/rating"
import type { Game } from "@/lib/types"

export default function MatchesWon({
  player,
  games,
}: {
  player: string
  games: Game[]
}) {
  const {
    wins,
    games: played,
    expectedWins,
    rating,
  } = getPlayerRating(player, games)

  return (
    <>
      <p className="text-3xl font-semibold text-gray-800 dark:text-gray-200">
        {wins} <span className="text-lg text-gray-500"> av {played} slag </span>
      </p>
      <p className="text-green-500 text-sm">
        <span className="font-bold">
          Forventet: {expectedWins.toFixed(1)} · Poeng: {Math.round(rating)}
        </span>
      </p>
    </>
  )
}
