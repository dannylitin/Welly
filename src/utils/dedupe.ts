import type { ActivityPlace } from '../types/places'

/**
 * Deduplicate places by place_id, keeping the first occurrence.
 */
export function dedupeByPlaceId(places: ActivityPlace[]): ActivityPlace[] {
  const seen = new Set<string>()
  const result: ActivityPlace[] = []

  for (const place of places) {
    if (!seen.has(place.place_id)) {
      seen.add(place.place_id)
      result.push(place)
    }
  }

  return result
}
