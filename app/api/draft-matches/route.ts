import { NextResponse } from "next/server"
import { createClient } from "next-sanity"
import { ALL_MATCHES_QUERY } from "@/lib/api"
import { apiVersion, dataset, projectId } from "@/sanity/env"

export async function GET() {
  try {
    const client = createClient({
      apiVersion,
      dataset,
      projectId,
      useCdn: false,
      perspective: "raw",
      token: process.env.SANITY_API_READ_TOKEN,
      ignoreBrowserTokenWarning: true,
    })

    const allMatches = await client.fetch(ALL_MATCHES_QUERY)

    // Filter for draft matches (those with _id starting with "drafts.")
    const draftMatches = (allMatches || []).filter((match) =>
      match._id?.startsWith("drafts."),
    )

    return NextResponse.json({ matches: draftMatches })
  } catch (error) {
    console.error("Error fetching draft matches:", error)
    return NextResponse.json(
      { error: "Failed to fetch draft matches" },
      { status: 500 },
    )
  }
}
