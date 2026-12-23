import type { ChartData } from "chart.js"
import { format, parseISO } from "date-fns"
import _ from "lodash"
import type { Game, PlayerWithGames } from "./types"

type LineData = ChartData<"line", number[], string>

export function getLeaderboard(data: PlayerWithGames[] | null | undefined) {
  if (!data) return null
  const leaderboard = data
    .filter((p) => p.games.length > 0)
    .map((player) => {
      return {
        _id: player._id,
        name: player.name,
        image: player.mainRepresentation,
        accumulatedAverages: getResultScoreAccumulatedAverageSeries(
          player._id,
          player.games,
        ),
        average: getPlayerAverageScore(player._id, player.games),
        ...getWinsAndExpected(player._id, player.games),
        played: player.games.length,
      }
    })

  return _.sortBy(leaderboard, ["average", "name"])
}

export function getWinsAndExpected(player: string, games: Game[]) {
  const played = getPlayerEntries(player, games)
  const won = played.filter((score) => score.isWinner)

  const expectedWins = won.length ** 1 / (won.length ** 1 + played.length ** 1)

  return {
    wins: won.length,
    expectedWins: Math.round(expectedWins * 100) / 100,
  }
}

export function getPlayerAverageScore(player: string, games: Game[]) {
  const playerResults = getPlayerResults(player, games)
  const gamesPlayed = playerResults.length
  const totaltSum = _.sum(_.flattenDeep(playerResults))
  return Math.round(totaltSum / gamesPlayed)
}

export function getResultScoreAccumulatedAverageSeries(
  player: string,
  games: Game[],
): LineData {
  const playerResults = getPlayerResults(player, games)
  const labels = games.map((game) => toDate(game.gameStart))
  const gamesPlayed = playerResults.length
  const averagePerRound = playerResults.map((r) => _.sum(_.flattenDeep(r)))
  const accumulatedAverage: number[] = []
  let acc = 0
  for (let i = 0; i < gamesPlayed; i++) {
    acc = acc + averagePerRound[i]
    accumulatedAverage.push(Math.round(acc / (i + 1)))
  }
  const data = {
    labels: labels,
    datasets: [
      {
        label: player,
        ...graphDefault,
        data: accumulatedAverage,
      },
    ],
  }
  return data
}

export function getResultScoreSeries(player: string, games: Game[]): LineData {
  const playerResults = getPlayerResults(player, games)
  const labels = games.map((game) => toDate(game.gameStart))
  const resultSerie = playerResults.map((round) => _.sum(_.flattenDeep(round)))
  const data = {
    labels: labels,
    datasets: [
      {
        label: player,
        ...graphDefault,
        data: resultSerie,
      },
    ],
  }
  return data
}

export function getResultScorePerRoundSeries(
  player: string,
  games: Game[],
): LineData {
  const playerResults = getPlayerResults(player, games)
  const labels = games.map((game) => toDate(game.gameStart))
  const transposed = transpose(playerResults)

  const colors = [
    "rgb(5, 150, 105)",
    "rgb(245, 158, 11)",
    "rgb(37, 99, 235)",
    "rgb(244, 114, 182)",
    "rgb(220, 38, 38)",
  ]

  const tressRoundLabels = [
    "To tress",
    "En av hver",
    "Tre tress",
    "To serier",
    "Sisten",
  ]

  const data = {
    labels: labels,
    datasets: [
      ...transposed.map((result, index) => {
        return {
          label: tressRoundLabels[index],
          fill: false,
          lineTension: 0.1,
          backgroundColor: "rgba(75,192,192,0.4)",
          borderColor: colors[index],
          borderCapStyle: "butt" as const,
          borderDash: [],
          borderDashOffset: 0.0,
          borderJoinStyle: "miter" as const,
          pointBorderColor: "rgba(75,192,192,1)",
          pointBackgroundColor: "#fff",
          pointBorderWidth: 1,
          pointHoverRadius: 5,
          pointHoverBackgroundColor: "rgba(75,192,192,1)",
          pointHoverBorderColor: "rgba(220,220,220,1)",
          pointHoverBorderWidth: 2,
          pointRadius: 4,
          pointHitRadius: 10,
          data: result,
        }
      }),
    ],
  }
  return data
}

function toDate(date: string | null) {
  if (!date) return ""
  const parsedDate = parseISO(date)
  return format(parsedDate, "dd.L.yyyy")
}

function getPlayerEntries(player: string, games: Game[]) {
  return games
    .flatMap((game) => game.results ?? [])
    .filter((entry) => entry.player?._ref === player)
}

function getPlayerResults(player: string, games: Game[]) {
  return getPlayerEntries(player, games).map((entry) => entry.score ?? [])
}

const transpose = (a: number[][]) => a[0].map((_, c) => a.map((r) => r[c]))

const graphDefault = {
  fill: false,
  lineTension: 0.1,
  backgroundColor: "rgba(75,192,192,0.4)",
  borderColor: "rgba(75,192,192,1)",
  borderCapStyle: "round" as const,
  borderDash: [],
  borderDashOffset: 0.0,
  borderJoinStyle: "miter" as const,
  pointBorderColor: "rgba(75,192,192,1)",
  pointBackgroundColor: "#fff",
  pointBorderWidth: 1,
  pointHoverRadius: 5,
  pointHoverBackgroundColor: "rgba(75,192,192,1)",
  pointHoverBorderColor: "rgba(220,220,220,1)",
  pointHoverBorderWidth: 2,
  pointRadius: 4,
  pointHitRadius: 10,
}
