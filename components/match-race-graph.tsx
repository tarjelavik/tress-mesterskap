"use client"

import {
  CategoryScale,
  type ChartData,
  Chart as ChartJS,
  type ChartOptions,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
} from "chart.js"
import { useTheme } from "next-themes"
import { Line } from "react-chartjs-2"

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineController,
  LineElement,
  Tooltip,
  Legend,
)

/**
 * Eight categorical colours in a fixed order, stepped separately for each surface.
 * A player keeps their colour for the whole game (it follows the entry, never the
 * rank), and a ninth player would fold into the legend as grey.
 */
const LIGHT = [
  "#257de0",
  "#f47230",
  "#00b894",
  "#f2a600",
  "#ee7fac",
  "#008a17",
  "#6a4ce2",
  "#ec4647",
]
const DARK = [
  "#338ced",
  "#e76624",
  "#00a888",
  "#d28e05",
  "#e24d8b",
  "#0aac23",
  "#9887ef",
  "#eb6263",
]

export type RaceSeries = {
  name: string
  /** The running total after each round. */
  totals: number[]
}

/**
 * How the game developed: each player's total after every round. Lines that stay
 * low belong to the leaders, and where they cross is where the lead changed.
 */
export default function MatchRaceGraph({ series }: { series: RaceSeries[] }) {
  const { resolvedTheme } = useTheme()
  const dark = resolvedTheme === "dark"
  const palette = dark ? DARK : LIGHT
  const text = dark ? "#a1a1aa" : "#52525b"
  const grid = dark ? "rgba(161,161,170,0.15)" : "rgba(82,82,91,0.12)"
  const surface = dark ? "#171717" : "#ffffff"
  const rounds = series[0]?.totals.length ?? 0

  const data: ChartData<"line", number[], string> = {
    labels: Array.from({ length: rounds }, (_, index) => `Runde ${index + 1}`),
    datasets: series.map((item, index) => ({
      label: item.name,
      data: item.totals,
      borderColor: palette[index % palette.length],
      backgroundColor: palette[index % palette.length],
      borderWidth: 2,
      pointRadius: 4,
      pointHoverRadius: 6,
      pointBorderColor: surface,
      pointBorderWidth: 2,
      // Straight lines: a running total never dips, and a curve would suggest it does.
      tension: 0,
    })),
  }

  const options: ChartOptions<"line"> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    plugins: {
      legend: {
        position: "bottom",
        labels: { color: text, usePointStyle: true, boxWidth: 8, boxHeight: 8 },
      },
      tooltip: {
        itemSort: (a, b) => (a.parsed.y ?? 0) - (b.parsed.y ?? 0),
      },
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: text } },
      y: {
        beginAtZero: true,
        grid: { color: grid },
        ticks: { color: text },
        title: { display: true, text: "Sum (lavere er bedre)", color: text },
      },
    },
  }

  return (
    <div className="relative h-[300px] w-full min-w-0 sm:h-[380px]">
      <Line data={data} options={options} />
    </div>
  )
}
