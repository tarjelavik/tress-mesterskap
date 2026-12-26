"use client"

import {
  type ChartData,
  Chart as ChartJS,
  type ChartOptions,
  Filler,
  Legend,
  LineElement,
  PointElement,
  RadarController,
  RadialLinearScale,
  Tooltip,
} from "chart.js"
import { useTheme } from "next-themes"
import { Radar } from "react-chartjs-2"
import { ROUND_NAMES } from "@/lib/playerStats"

ChartJS.register(
  RadarController,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
)

const round1 = (value: number) => Math.round(value * 10) / 10

/**
 * Average score in each round for one player and for their opponents, as two
 * shapes on the same spokes. Lower is better, so the closer a point is to the
 * centre the better the player did in that round; where the player's shape is
 * inside the grey one, that is a strength.
 */
export default function RoundRadarGraph({
  playerName,
  player,
  field,
}: {
  playerName: string
  player: number[]
  field: number[]
}) {
  const { resolvedTheme } = useTheme()
  const dark = resolvedTheme === "dark"
  const text = dark ? "#a1a1aa" : "#52525b"
  const grid = dark ? "rgba(161,161,170,0.2)" : "rgba(82,82,91,0.15)"
  const accent = "rgb(5, 150, 105)"
  const muted = dark ? "rgb(161, 161, 170)" : "rgb(113, 113, 122)"
  const surface = dark ? "#171717" : "#ffffff"

  const data: ChartData<"radar", number[], string> = {
    labels: [...ROUND_NAMES],
    datasets: [
      {
        label: playerName,
        data: player.map(round1),
        borderColor: accent,
        backgroundColor: "rgba(5, 150, 105, 0.22)",
        pointBackgroundColor: accent,
        pointBorderColor: surface,
        pointBorderWidth: 2,
        pointRadius: 4,
        borderWidth: 2,
      },
      {
        label: "Motspillere",
        data: field.map(round1),
        borderColor: muted,
        backgroundColor: "rgba(148, 163, 184, 0.12)",
        pointBackgroundColor: muted,
        pointBorderColor: surface,
        pointBorderWidth: 2,
        pointRadius: 3,
        borderWidth: 1.5,
        borderDash: [5, 4],
      },
    ],
  }

  const options: ChartOptions<"radar"> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
        labels: { color: text, usePointStyle: true, boxWidth: 8, boxHeight: 8 },
      },
      tooltip: {
        callbacks: {
          afterBody: (items) => {
            const round = items[0]?.dataIndex ?? 0
            const difference = round1(player[round] - field[round])
            if (difference === 0) return "Likt som motspillerne"
            return difference < 0
              ? `${Math.abs(difference)} bedre enn motspillerne`
              : `${difference} dårligere enn motspillerne`
          },
        },
      },
    },
    scales: {
      r: {
        beginAtZero: true,
        angleLines: { color: grid },
        grid: { color: grid },
        pointLabels: { color: text, font: { size: 12 } },
        ticks: {
          color: text,
          // The numbers crowd the centre; the tooltip has the exact values.
          display: false,
          backdropColor: "transparent",
          showLabelBackdrop: false,
        },
      },
    },
  }

  return (
    <div className="relative h-[320px] w-full min-w-0">
      <Radar data={data} options={options} />
    </div>
  )
}
