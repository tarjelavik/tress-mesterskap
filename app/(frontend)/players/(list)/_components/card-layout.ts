/**
 * Where everything sits on a player card. The real cards and the loading
 * skeleton share these, so the skeleton has the same shape as what replaces it.
 * Sizes are in `cqw` (1% of the card's width) and need a container around the card.
 */

/** The card: 5 : 7 like a real one, light in dark mode like paper. */
export const CARD_FACE =
  "relative aspect-[5/7] overflow-hidden rounded-[6cqw] border border-neutral-300 bg-[#fbfaf6] text-neutral-900 shadow-[0_1px_2px_rgba(0,0,0,0.12),0_6px_14px_-6px_rgba(0,0,0,0.25)]"

/** The wrapper that makes the card a size container and sets its maximum width. */
export const CARD_BOX =
  "@container group relative mx-auto block w-full max-w-[17rem] min-[380px]:max-w-none"

/** The rank and suit in the top left and the bottom right corner. */
export const INDEX_TOP = "top-[5cqw] left-[4.5cqw]"
export const INDEX_BOTTOM = "right-[4.5cqw] bottom-[5cqw] rotate-180"

/** The framed picture in the middle, like the court on a face card. */
export const PICTURE_FRAME =
  "absolute inset-x-[18.5cqw] top-[13cqw] bottom-[29cqw]"

/** The name and the record at the bottom. */
export const NAME_BLOCK =
  "absolute inset-x-[21cqw] bottom-[5cqw] text-center font-serif"
