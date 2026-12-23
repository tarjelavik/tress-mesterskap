"use client"

import type { ChartData } from "chart.js"
import { Line } from "react-chartjs-2"

export default function ScoreAccumulatedAverageGraphListView({
  data,
}: {
  data: ChartData<"line">
}) {
  return <Line data={data} width={400} height={400} />
}
