"use client"

import {
  CategoryScale,
  type ChartData,
  Chart as ChartJS,
  type ChartOptions,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from "chart.js"
import { format, parseISO } from "date-fns"
import { nb } from "date-fns/locale"
import { useTheme } from "next-themes"
import { Chart } from "react-chartjs-2"
import { type GamePoint, RECENT_WINDOW } from "@/lib/playerStats"

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
)

const day = (date: string | null, pattern: string) =>
  date ? format(parseISO(date), pattern, { locale: nb }) : ""

const round1 = (value: number) => Math.round(value * 10) / 10

/**
 * Every game as a dot (green when won), the average of the last games as a line
 * and the all-time average as a dashed line. Lower is better, so a falling line
 * means the player is improving.
 */
export default function PlayerProgressGraph({
  series,
}: {
  series: GamePoint[]
}) {
  const { resolvedTheme } = useTheme()
  const dark = resolvedTheme === "dark"
  const text = dark ? "#a1a1aa" : "#52525b"
  const grid = dark ? "rgba(161,161,170,0.15)" : "rgba(82,82,91,0.12)"
  const accent = "rgb(5, 150, 105)"
  const muted = dark ? "rgba(161,161,170,0.55)" : "rgba(113,113,122,0.55)"

  const data: ChartData<"line", number[], string> = {
    labels: series.map((point) => day(point.gameStart, "d. MMM yyyy")),
    datasets: [
      {
        type: "line",
        label: "Kamper",
        data: series.map((point) => point.total),
        showLine: false,
        pointRadius: series.length > 60 ? 3 : 4,
        pointHoverRadius: 6,
        pointBackgroundColor: series.map((point) =>
          point.isWinner ? accent : muted,
        ),
        pointBorderWidth: 0,
        order: 3,
      },
      {
        type: "line",
        label: `Snitt siste ${RECENT_WINDOW}`,
        data: series.map((point) => round1(point.recentAverage)),
        borderColor: accent,
        backgroundColor: accent,
        borderWidth: 2.5,
        pointRadius: 0,
        pointHoverRadius: 4,
        tension: 0.3,
        order: 1,
      },
      {
        type: "line",
        label: "Snitt totalt",
        data: series.map((point) => round1(point.careerAverage)),
        borderColor: text,
        backgroundColor: text,
        borderWidth: 1.5,
        borderDash: [6, 4],
        pointRadius: 0,
        pointHoverRadius: 3,
        tension: 0.3,
        order: 2,
      },
    ],
  }

  const options: ChartOptions<"line"> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          color: text,
          boxWidth: 12,
          usePointStyle: true,
          // The dots use per-point colours, so give their legend entry a fixed one.
          generateLabels: (chart) =>
            ChartJS.defaults.plugins.legend.labels
              .generateLabels(chart)
              .map((item) =>
                item.text === "Kamper"
                  ? { ...item, fillStyle: muted, strokeStyle: muted }
                  : item,
              ),
        },
      },
      tooltip: {
        callbacks: {
          title: (items) => {
            const point = series[items[0]?.dataIndex ?? 0]
            return point?.name ?? day(point?.gameStart ?? null, "d. MMM yyyy")
          },
          afterTitle: (items) =>
            day(
              series[items[0]?.dataIndex ?? 0]?.gameStart ?? null,
              "d. MMMM yyyy",
            ),
          label: (item) => {
            const point = series[item.dataIndex]
            if (item.datasetIndex === 0) {
              return `Sum ${point.total} · ${point.placement}. plass av ${point.players}${point.isWinner ? " ⭐" : ""}`
            }
            return `${item.dataset.label}: ${item.formattedValue}`
          },
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: text, maxTicksLimit: 8, maxRotation: 0 },
      },
      y: {
        grid: { color: grid },
        ticks: { color: text },
        title: {
          display: true,
          text: "Sum per kamp (lavere er bedre)",
          color: text,
        },
      },
    },
  }

  return (
    <div className="h-[320px] w-full sm:h-[420px]">
      <Chart type="line" data={data} options={options} />
    </div>
  )
}
