import type { ActivityBucket, CostInfo } from '../types/places'

const PRICE_LABELS = ['Free', '$', '$$', '$$$', '$$$$']

/**
 * Derive cost info from place types, bucket, and price_level.
 */
export function deriveCostInfo(
  types: string[],
  bucket: ActivityBucket,
  priceLevel?: number
): CostInfo {
  // Parks and libraries are likely free
  if (types.includes('park') || types.includes('library')) {
    return { label: 'Free (likely)', category: 'free' }
  }

  // Playgrounds and parks/hikes that aren't restaurants/bars/stores
  const isCommercial = types.some((t) =>
    ['restaurant', 'bar', 'store', 'shopping_mall', 'food'].includes(t)
  )
  if (
    (bucket === 'parks_hikes' || bucket === 'playgrounds') &&
    !isCommercial &&
    priceLevel === undefined
  ) {
    return { label: 'Free (likely)', category: 'free' }
  }

  // If price_level exists, use it
  if (priceLevel !== undefined && priceLevel >= 0 && priceLevel <= 4) {
    if (priceLevel === 0) {
      return { label: 'Free', category: 'free', priceLevel }
    }
    return { label: PRICE_LABELS[priceLevel], category: 'paid', priceLevel }
  }

  return { label: 'Paid/Unknown', category: 'unknown' }
}
