import _ from "lodash"
import { getPlayerRating } from "./rating"
import type { Game, PlayerWithGames } from "./types"

export function getLeaderboard(data: PlayerWithGames[] | null | undefined) {
  if (!data) return null
  const leaderboard = data
    .filter((p) => p.games.length > 0)
    .map((player) => {
      const { games: _games, ...rating } = getPlayerRating(
        player._id,
        player.games,
      )
      return {
        _id: player._id,
        name: player.name,
        image: player.mainRepresentation,
        average: getPlayerAverageScore(player._id, player.games),
        ...rating,
        played: player.games.length,
      }
    })

  // Best rating first, with players who have only played a few games listed below
  // everyone else. Players tied on rating are listed alphabetically.
  return _.orderBy(
    leaderboard,
    ["provisional", "rating", "name"],
    ["asc", "desc", "asc"],
  )
}

export function getPlayerAverageScore(player: string, games: Game[]) {
  const playerResults = getPlayerResults(player, games)
  const gamesPlayed = playerResults.length
  const totaltSum = _.sum(_.flattenDeep(playerResults))
  return Math.round(totaltSum / gamesPlayed)
}

function getPlayerEntries(player: string, games: Game[]) {
  return games
    .flatMap((game) => game.results ?? [])
    .filter((entry) => entry.player?._ref === player)
}

function getPlayerResults(player: string, games: Game[]) {
  return getPlayerEntries(player, games).map((entry) => entry.score ?? [])
}
