/** A draft older than this is not a match in progress. */
export const LIVE_WINDOW_HOURS = 12

export const liveSince = (now = new Date()) =>
  new Date(now.getTime() - LIVE_WINDOW_HOURS * 60 * 60 * 1000).toISOString()

/** Drafts only: the matches that are being played right now. */
export const LIVE_LISTEN_QUERY = `*[_type == "match" && _id in path("drafts.**")]`
