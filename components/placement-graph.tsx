"use client"

import {
  BarElement,
  CategoryScale,
  type ChartData,
  Chart as ChartJS,
  type ChartOptions,
  LinearScale,
  Tooltip,
} from "chart.js"
import { useTheme } from "next-themes"
import { Bar } from "react-chartjs-2"

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip)

const label = (index: number, buckets: number) =>
  index === buckets - 1 ? `${index + 1}+` : `${index + 1}.`

/** How many games the player finished 1st, 2nd, 3rd and so on. Wins are green. */
export default function PlacementGraph({ counts }: { counts: number[] }) {
  const { resolvedTheme } = useTheme()
  const dark = resolvedTheme === "dark"
  const text = dark ? "#a1a1aa" : "#52525b"
  const grid = dark ? "rgba(161,161,170,0.15)" : "rgba(82,82,91,0.12)"
  const total = counts.reduce((sum, count) => sum + count, 0)

  const data: ChartData<"bar", number[], string> = {
    labels: counts.map((_, index) => label(index, counts.length)),
    datasets: [
      {
        label: "Spill",
        data: counts,
        backgroundColor: counts.map((_, index) =>
          index === 0
            ? "rgb(5, 150, 105)"
            : dark
              ? "rgba(161,161,170,0.45)"
              : "rgba(148,163,184,0.65)",
        ),
        borderRadius: 4,
      },
    ],
  }

  const options: ChartOptions<"bar"> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          title: (items) => {
            const index = items[0]?.dataIndex ?? 0
            return index === counts.length - 1
              ? `${index + 1}. plass eller lavere`
              : `${index + 1}. plass`
          },
          label: (item) => {
            const count = item.parsed.y ?? 0
            const share = total ? Math.round((count / total) * 100) : 0
            return `${count} spill (${share} %)`
          },
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: text },
        title: { display: true, text: "Plassering", color: text },
      },
      y: {
        beginAtZero: true,
        grid: { color: grid },
        ticks: { color: text, precision: 0 },
        title: { display: true, text: "Antall spill", color: text },
      },
    },
  }

  return (
    <div className="relative h-[320px] w-full min-w-0">
      <Bar data={data} options={options} />
    </div>
  )
}
