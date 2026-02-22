import type { ActivityBucket } from '../types/places'

const BUCKET_DESCRIPTIONS: Record<ActivityBucket, string> = {
  playgrounds: 'Playground for kids',
  parks_hikes: 'Park & outdoor space',
  museums: 'Museum & learning center',
  libraries: 'Public library',
  indoor_play: 'Indoor play space',
  restaurants: 'Kid-friendly restaurant',
  breweries: 'Brewery',
}

/**
 * Generate a short 1-line description from bucket and types.
 */
export function generateDescription(
  bucket: ActivityBucket,
  types: string[],
  name: string
): string {
  const nameLower = name.toLowerCase()

  if (bucket === 'breweries') {
    const hasKidSignals =
      nameLower.includes('family') ||
      nameLower.includes('kids') ||
      nameLower.includes('play')
    return hasKidSignals ? 'Kid-friendly brewery' : 'Brewery'
  }

  if (bucket === 'restaurants') {
    if (
      nameLower.includes('pizza') ||
      types.includes('meal_delivery')
    ) {
      return 'Family restaurant'
    }
    return 'Kid-friendly restaurant'
  }

  if (bucket === 'parks_hikes' && (nameLower.includes('trail') || nameLower.includes('hike'))) {
    return 'Hiking trail & nature area'
  }

  return BUCKET_DESCRIPTIONS[bucket]
}

/**
 * Check if brewery appears kid-friendly from name/types.
 */
export function checkKidFriendly(
  name: string,
  types: string[]
): 'yes' | 'unknown' {
  const combined = `${name} ${types.join(' ')}`.toLowerCase()
  const signals = ['family', 'kids', 'kid', 'play area', 'playground', 'child']
  return signals.some((s) => combined.includes(s)) ? 'yes' : 'unknown'
}
