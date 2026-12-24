import { NextResponse } from "next/server"
import { fetchLiveMatches } from "@/lib/liveServer"

export const dynamic = "force-dynamic"

/** One-off snapshot of the matches in progress. The stream is the main channel. */
export async function GET() {
  try {
    const matches = await fetchLiveMatches()
    return NextResponse.json(
      { matches },
      { headers: { "Cache-Control": "no-store" } },
    )
  } catch (error) {
    console.error("Error fetching live matches:", error)
    return NextResponse.json(
      { error: "Failed to fetch live matches" },
      { status: 500 },
    )
  }
}
