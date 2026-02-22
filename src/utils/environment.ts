import type { ActivityBucket, Environment } from '../types/places'

/**
 * Infer environment (indoor/outdoor/both) from types, name, and bucket.
 */
export function inferEnvironment(
  types: string[],
  name: string,
  bucket: ActivityBucket
): Environment {
  const nameLower = name.toLowerCase()

  // Indoor signals
  if (
    nameLower.includes('indoor') ||
    bucket === 'indoor_play' ||
    bucket === 'museums' ||
    bucket === 'libraries'
  ) {
    return 'indoor'
  }

  // Outdoor signals
  if (
    types.includes('park') ||
    bucket === 'parks_hikes' ||
    bucket === 'playgrounds'
  ) {
    return 'outdoor'
  }

  return 'both'
}
