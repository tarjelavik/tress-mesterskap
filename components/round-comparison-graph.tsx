"use client"

import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  type ChartOptions,
  Legend,
  LinearScale,
  Tooltip,
} from "chart.js"
import { useTheme } from "next-themes"
import { Bar } from "react-chartjs-2"
import { ROUND_NAMES } from "@/lib/playerStats"

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend)

const round1 = (value: number) => Math.round(value * 10) / 10

/**
 * Average score per round for one player next to the average of their opponents in
 * the same games. Lower is better, so a shorter bar than the grey one is a strength.
 */
export default function RoundComparisonGraph({
  playerName,
  player,
  field,
}: {
  playerName: string
  player: number[]
  field: number[]
}) {
  const { resolvedTheme } = useTheme()
  const text = resolvedTheme === "dark" ? "#a1a1aa" : "#52525b"
  const grid =
    resolvedTheme === "dark" ? "rgba(161,161,170,0.15)" : "rgba(82,82,91,0.12)"

  const data = {
    labels: [...ROUND_NAMES],
    datasets: [
      {
        label: playerName,
        data: player.map(round1),
        backgroundColor: "rgb(5, 150, 105)",
        borderRadius: 4,
      },
      {
        label: "Motspillere",
        data: field.map(round1),
        backgroundColor: "rgba(148, 163, 184, 0.55)",
        borderRadius: 4,
      },
    ],
  }

  const options: ChartOptions<"bar"> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    plugins: {
      legend: { position: "bottom", labels: { color: text, boxWidth: 12 } },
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
      x: { grid: { display: false }, ticks: { color: text } },
      y: {
        beginAtZero: true,
        grid: { color: grid },
        ticks: { color: text },
        title: {
          display: true,
          text: "Snittpoeng (lavere er bedre)",
          color: text,
        },
      },
    },
  }

  return (
    <div className="w-full h-[300px] sm:h-[360px]">
      <Bar data={data} options={options} />
    </div>
  )
}
