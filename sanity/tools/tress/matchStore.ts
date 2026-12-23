import type { SanityClient } from "sanity"
import { type Entry, normalizeScores } from "./scoring"

export type PlayerOption = {
  _id: string
  name: string
  imageUrl?: string
  recentGames: number
}

export type TournamentOption = {
  _id: string
  name: string
  /** True if today falls between the tournament's start and end date. */
  isActive: boolean
}

export type DraftSummary = {
  id: string
  name: string
  updatedAt: string
}

const draftId = (id: string) => `drafts.${id}`

const PLAYERS_QUERY = `*[_type == "player" && !(_id in path("drafts.**"))]{
  _id,
  "name": coalesce(name, "Uten navn"),
  "imageUrl": mainRepresentation.asset->url + "?w=96&h=96&fit=crop",
  "recentGames": count(*[_type == "match" && references(^._id) && gameStart > $since])
} | order(recentGames desc, name asc)`

const TOURNAMENTS_QUERY = `*[_type == "tournament" && !(_id in path("drafts.**"))]
  | order(coalesce(end, start) desc){
    _id,
    "name": coalesce(name, "Uten navn"),
    "isActive": defined(start) && defined(end) && start <= $today && end >= $today
  }`

const DRAFTS_QUERY = `*[_type == "match" && _id in path("drafts.**")]
  | order(_updatedAt desc)[0...5]{_id, name, _updatedAt}`

const MATCH_QUERY = `*[_id == $id][0]{
  name,
  "tournamentId": partOf[0]._ref,
  results[]{
    isWinner,
    score,
    "playerId": player._ref,
    "name": coalesce(player->name, "Ukjent"),
    "imageUrl": player->mainRepresentation.asset->url + "?w=96&h=96&fit=crop"
  }
}`

type StoredResult = {
  _key: string
  _type: "playerResult"
  player: { _type: "reference"; _ref: string }
  isWinner: boolean
  score: number[]
}

function toStoredResults(entries: readonly Entry[]): StoredResult[] {
  return entries.map((entry) => ({
    _key: entry.playerId,
    _type: "playerResult",
    player: { _type: "reference", _ref: entry.playerId },
    isWinner: entry.isWinner,
    score: normalizeScores(entry.scores),
  }))
}

export function fetchPlayers(client: SanityClient): Promise<PlayerOption[]> {
  // Players who played in the last 90 days are listed first.
  const since = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString()
  return client
    .fetch<(Omit<PlayerOption, "imageUrl"> & { imageUrl: string | null })[]>(
      PLAYERS_QUERY,
      { since },
    )
    .then((players) =>
      players.map((player) => ({
        ...player,
        imageUrl: player.imageUrl ?? undefined,
      })),
    )
}

export function fetchTournaments(
  client: SanityClient,
): Promise<TournamentOption[]> {
  const today = new Date().toISOString().slice(0, 10)
  return client.fetch(TOURNAMENTS_QUERY, { today })
}

const tournamentRefs = (tournamentId: string) => [
  { _key: tournamentId, _type: "reference", _ref: tournamentId },
]

/** Sets (or clears) which tournament the match is part of. */
export async function setTournament(
  client: SanityClient,
  id: string,
  tournamentId: string | null,
) {
  const patch = client.patch(draftId(id))
  await (tournamentId
    ? patch.set({ partOf: tournamentRefs(tournamentId) })
    : patch.unset(["partOf"])
  ).commit()
}

export async function fetchDrafts(
  client: SanityClient,
): Promise<DraftSummary[]> {
  const drafts: { _id: string; name?: string; _updatedAt: string }[] =
    await client.fetch(DRAFTS_QUERY)
  return drafts.map((draft) => ({
    id: draft._id.replace(/^drafts\./, ""),
    name: draft.name ?? "Uten navn",
    updatedAt: draft._updatedAt,
  }))
}

export async function createPlayer(
  client: SanityClient,
  name: string,
): Promise<PlayerOption> {
  const created = await client.create({ _type: "player", name })
  return { _id: created._id, name, recentGames: 0 }
}

/** Creates the match as a draft, which also makes it show up in the live view on the site. */
export async function createDraftMatch(
  client: SanityClient,
  players: readonly { _id: string; name: string }[],
  tournamentId: string | null = null,
): Promise<string> {
  const id = crypto.randomUUID()
  const now = new Date()
  await client.create({
    _id: draftId(id),
    _type: "match",
    name: `Tresskamp - ${now.toLocaleString("nb-NO")}`,
    gameStart: now.toISOString(),
    ...(tournamentId && { partOf: tournamentRefs(tournamentId) }),
    results: toStoredResults(
      players.map((player) => ({
        playerId: player._id,
        name: player.name,
        scores: [],
        isWinner: false,
      })),
    ),
  })
  return id
}

export async function loadMatch(
  client: SanityClient,
  id: string,
): Promise<{
  name: string
  tournamentId: string | null
  entries: Entry[]
} | null> {
  const match: {
    name?: string
    tournamentId?: string
    results?: {
      isWinner?: boolean
      score?: number[]
      playerId?: string
      name: string
      imageUrl?: string
    }[]
  } | null = await client.fetch(MATCH_QUERY, { id: draftId(id) })

  if (!match) return null

  return {
    name: match.name ?? "Tresskamp",
    tournamentId: match.tournamentId ?? null,
    entries: (match.results ?? [])
      .filter((result) => result.playerId)
      .map((result) => ({
        playerId: result.playerId as string,
        name: result.name,
        imageUrl: result.imageUrl ?? undefined,
        scores: normalizeScores(result.score),
        isWinner: result.isWinner === true,
      })),
  }
}

export async function saveResults(
  client: SanityClient,
  id: string,
  entries: readonly Entry[],
) {
  await client
    .patch(draftId(id))
    .set({ results: toStoredResults(entries) })
    .commit()
}

/** Publishes the draft in one transaction: write the published document, delete the draft. */
export async function publishMatch(
  client: SanityClient,
  id: string,
  entries: readonly Entry[],
) {
  await saveResults(client, id, entries)
  const draft = await client.getDocument(draftId(id))
  if (!draft) throw new Error("Fant ikke utkastet")

  const { _rev, _createdAt, _updatedAt, ...fields } = draft
  await client
    .transaction()
    .createOrReplace({ ...fields, _id: id, _type: "match" })
    .delete(draftId(id))
    .commit()
}

export function discardDraft(client: SanityClient, id: string) {
  return client.delete(draftId(id))
}
