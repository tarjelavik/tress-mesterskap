/** Stable keys for placeholder lists, so skeleton rows don't use array indexes as keys. */
export const skeletonKeys = (count: number) =>
  Array.from({ length: count }, (_, i) => `skeleton-${i}`)
