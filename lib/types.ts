import type {
  LEADERBOARD_QUERY_RESULT,
  MATCH_QUERY_RESULT,
  PLAYER_QUERY_RESULT,
  PLAYERS_BY_YEAR_QUERY_RESULT,
  PLAYERS_QUERY_RESULT,
} from "@/sanity.types"

/** A match as returned by the shared `matchFields` projection. */
export type MatchData = MATCH_QUERY_RESULT[number]
export type MatchResult = NonNullable<MatchData["results"]>[number]

/** A player in the players overview. */
export type PlayerListItem = PLAYERS_QUERY_RESULT[number]

/** A player with their games, as used by the score graphs and leaderboards. */
export type PlayerWithGames =
  | PLAYER_QUERY_RESULT[number]
  | LEADERBOARD_QUERY_RESULT[number]
  | PLAYERS_BY_YEAR_QUERY_RESULT[number]
export type Game = PlayerWithGames["games"][number]
